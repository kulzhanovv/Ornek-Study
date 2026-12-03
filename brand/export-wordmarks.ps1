# Export the custom letter outlines and the selected Node icon on Windows.
param(
    [string]$OutputDir = (Join-Path $PSScriptRoot '../../ornek-wordmark')
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore,WindowsBase
$culture = [Globalization.CultureInfo]::InvariantCulture
[Threading.Thread]::CurrentThread.CurrentCulture = $culture
$utf8 = [Text.UTF8Encoding]::new($false)
$marks = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'wordmarks.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$concepts = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'concepts.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$icon = $concepts | Where-Object id -eq 'node'
if (!$icon -or $icon.paths.Count -ne 2) { throw 'Expected the two original Node outlines' }
$palettes = [ordered]@{
    'color-light' = @{ bg='#F5F5F7'; ink='#202735'; accent='#4869AC'; study='#515C70' }
    'color-dark' = @{ bg='#141519'; ink='#F4F4F5'; accent='#96B3F1'; study='#B8C0D2' }
    'mono-light' = @{ bg='#FFFFFF'; ink='#18181B'; accent='#18181B'; study='#18181B' }
    'mono-dark' = @{ bg='#141519'; ink='#FFFFFF'; accent='#FFFFFF'; study='#FFFFFF' }
}
$widths = @{ strict=136; soft=160; balanced=160 }

function Brush($color) {
    [Windows.Media.SolidColorBrush]::new([Windows.Media.ColorConverter]::ConvertFromString($color))
}
function Path-Part($data, $color, $transform = '', $rule = 'evenodd') {
    @{ data=$data; color=$color; transform=$transform; rule=$rule }
}
function Get-StudyOutline {
    $face = [Windows.Media.Typeface]::new([Windows.Media.FontFamily]::new('Segoe UI'),[Windows.FontStyles]::Normal,
        [Windows.FontWeights]::SemiBold,[Windows.FontStretches]::Normal)
    $label = [Windows.Media.FormattedText]::new('Study',$culture,[Windows.FlowDirection]::LeftToRight,
        $face,27,(Brush '#18181B'),1.0)
    $label.BuildGeometry([Windows.Point]::new(0,(40 - $label.Baseline))).GetOutlinedPathGeometry()
}
$studyOutline = Get-StudyOutline
$studyData = $studyOutline.ToString($culture) -replace '^F[01]\s*',''
$studyData = [regex]::Replace($studyData,'-?\d+\.\d+',{
    param($number)
    [double]::Parse($number.Value,$culture).ToString('0.##',$culture)
})
$studyRule = if ($studyOutline.FillRule -eq [Windows.Media.FillRule]::Nonzero) { 'nonzero' } else { 'evenodd' }

function Get-Parts($mark, $palette, [string]$kind) {
    $iconTransform = if ($kind -eq 'icon') { '' } else { 'translate(0 1.85) scale(.93)' }
    foreach ($part in $icon.paths) {
        $ink = if ($part.accent) { $palette.accent } else { $palette.ink }
        Path-Part $part.d $ink $iconTransform
    }
    if ($kind -eq 'icon') { return }
    foreach ($letter in $mark.letterforms) {
        $transform = if ($mark.id -eq 'strict') {
            'translate({0} 0) scale(.86 1)' -f [Math]::Round(44 + ($letter.x - 44) * .86,2)
        } else { 'translate({0} 0)' -f $letter.x }
        Path-Part $letter.d $palette.ink $transform
    }
    if ($kind -eq 'lockup') {
        Path-Part $studyData $palette.study ('translate({0} 0)' -f ($widths[$mark.id] + 9)) $studyRule
    }
}
function Get-Size($mark, $kind) {
    switch ($kind) {
        'icon' { 48 }
        'wordmark' { $widths[$mark.id] }
        'lockup' { $widths[$mark.id] + 82 }
    }
}
function New-Svg($parts, $width, $name) {
    $body = ($parts | ForEach-Object {
        $transform = if ($_.transform) { ' transform="{0}"' -f $_.transform } else { '' }
        '<path fill="{0}" fill-rule="{1}"{2} d="{3}"/>' -f $_.color,$_.rule,$transform,$_.data
    }) -join ''
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {0} 48" role="img" aria-label="{1}">{2}</svg>' -f $width,$name,$body
}
function Paint($drawing, $parts, [double]$left, [double]$top, [double]$scale) {
    $drawing.PushTransform([Windows.Media.TranslateTransform]::new($left,$top))
    $drawing.PushTransform([Windows.Media.ScaleTransform]::new($scale,$scale))
    foreach ($part in $parts) {
        $rule = if ($part.rule -eq 'nonzero') { 'F1 ' } else { 'F0 ' }
        $geometry = [Windows.Media.Geometry]::Parse($rule + $part.data)
        $transform = [regex]::Match($part.transform,'translate\(([\d.]+) ([\d.]+)\)')
        $innerScale = [regex]::Match($part.transform,'scale\(([\d.]+)(?: ([\d.]+))?\)')
        if ($transform.Success) {
            $drawing.PushTransform([Windows.Media.TranslateTransform]::new([double]$transform.Groups[1].Value,[double]$transform.Groups[2].Value))
        }
        if ($innerScale.Success) {
            $factor = [double]$innerScale.Groups[1].Value
            $factorY = if ($innerScale.Groups[2].Success) { [double]$innerScale.Groups[2].Value } else { $factor }
            $drawing.PushTransform([Windows.Media.ScaleTransform]::new($factor,$factorY))
        }
        $drawing.DrawGeometry((Brush $part.color),$null,$geometry)
        if ($innerScale.Success) { $drawing.Pop() }
        if ($transform.Success) { $drawing.Pop() }
    }
    $drawing.Pop()
    $drawing.Pop()
}
function Save-Png($path, [int]$width, [int]$height, [scriptblock]$paint) {
    $visual = [Windows.Media.DrawingVisual]::new()
    $drawing = $visual.RenderOpen()
    try { & $paint $drawing } finally { $drawing.Close() }
    $bitmap = [Windows.Media.Imaging.RenderTargetBitmap]::new($width,$height,96,96,[Windows.Media.PixelFormats]::Pbgra32)
    $bitmap.Render($visual)
    $encoder = [Windows.Media.Imaging.PngBitmapEncoder]::new()
    $encoder.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($bitmap))
    $stream = [IO.File]::Create($path)
    try { $encoder.Save($stream) } finally { $stream.Dispose() }
}
function Backdrop($drawing, $color, [double]$x, [double]$y, [double]$w, [double]$h) {
    $drawing.DrawRectangle((Brush $color), $null, [Windows.Rect]::new($x,$y,$w,$h))
}
function Label($drawing, $text, [double]$size, $color, [double]$x, [double]$y) {
    $label = [Windows.Media.FormattedText]::new($text,$culture,[Windows.FlowDirection]::LeftToRight,
        [Windows.Media.Typeface]::new('Segoe UI'),$size,(Brush $color),1.0)
    $drawing.DrawText($label,[Windows.Point]::new($x,$y))
}

$OutputDir = [IO.Path]::GetFullPath($OutputDir)
New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
$icons = Join-Path $OutputDir 'icon'
New-Item -ItemType Directory -Path $icons -Force | Out-Null
foreach ($key in $palettes.Keys) {
    $palette = $palettes[$key]
    $parts = @(Get-Parts $null $palette 'icon')
    [IO.File]::WriteAllText((Join-Path $icons "$key.svg"),(New-Svg $parts 48 'Ornek'),$utf8)
    Save-Png (Join-Path $icons "$key.png") 512 512 {
        param($drawing)
        Backdrop $drawing $palette.bg 0 0 512 512
        Paint $drawing $parts 47 47 (418/48)
    }
}
$palette = $palettes.'color-dark'
$parts = @(Get-Parts $null $palette 'icon')
# Insert the tile only once, before the first outline.
$iconSvg = (New-Svg $parts 48 'Ornek') -replace 'aria-label="Ornek">','aria-label="Ornek"><rect width="48" height="48" rx="10" fill="#141519"/>'
[IO.File]::WriteAllText((Join-Path $icons 'favicon.svg'),$iconSvg,$utf8)
$faviconFrames = foreach ($size in 16,32,48) {
    $framePath = Join-Path $icons "favicon-$size.png"
    Save-Png $framePath $size $size {
        param($drawing)
        $drawing.DrawRoundedRectangle((Brush $palette.bg),$null,[Windows.Rect]::new(0,0,$size,$size),$size/5,$size/5)
        Paint $drawing $parts 0 0 ($size/48)
    }
    @{ size=$size; data=[IO.File]::ReadAllBytes($framePath) }
}
$ico = [IO.File]::Create((Join-Path $icons 'favicon.ico'))
try {
    $writer = [IO.BinaryWriter]::new($ico)
    $writer.Write([uint16]0)
    $writer.Write([uint16]1)
    $writer.Write([uint16]$faviconFrames.Count)
    $offset = 6 + 16 * $faviconFrames.Count
    foreach ($frame in $faviconFrames) {
        $writer.Write([byte]$frame.size)
        $writer.Write([byte]$frame.size)
        $writer.Write([uint16]0)
        $writer.Write([uint16]1)
        $writer.Write([uint16]32)
        $writer.Write([uint32]$frame.data.Length)
        $writer.Write([uint32]$offset)
        $offset += $frame.data.Length
    }
    foreach ($frame in $faviconFrames) { $writer.Write([byte[]]$frame.data) }
    $writer.Flush()
} finally { $ico.Dispose() }
foreach ($mark in $marks) {
    $folder = Join-Path $OutputDir $mark.id
    New-Item -ItemType Directory -Path $folder -Force | Out-Null
    foreach ($kind in 'wordmark','lockup') {
        $width = Get-Size $mark $kind
        $name = if ($kind -eq 'lockup') { 'Ornek Study' } else { 'Ornek' }
        foreach ($key in $palettes.Keys) {
            $palette = $palettes[$key]
            $parts = @(Get-Parts $mark $palette $kind)
            [IO.File]::WriteAllText((Join-Path $folder "$kind-$key.svg"),(New-Svg $parts $width $name),$utf8)
            Save-Png (Join-Path $folder "$kind-$key.png") ($width * 6) 288 {
                param($drawing)
                Paint $drawing $parts 0 0 6
            }
        }
    }
    Save-Png (Join-Path $OutputDir "$($mark.id)-preview.png") 760 294 {
        param($drawing)
        $scale = 3.1
        $markWidth = Get-Size $mark 'wordmark'
        $left = (760 - $scale * $markWidth) / 2
        Backdrop $drawing $palettes.'color-dark'.bg 0 0 760 147
        Backdrop $drawing $palettes.'color-light'.bg 0 147 760 147
        Paint $drawing @(Get-Parts $mark $palettes.'color-dark' 'wordmark') $left -2 $scale
        Paint $drawing @(Get-Parts $mark $palettes.'color-light' 'wordmark') $left 145 $scale
    }
}

$selected = $marks | Where-Object id -eq 'balanced'
Save-Png (Join-Path $OutputDir 'balanced-applications.png') 1000 588 {
    param($drawing)
    Backdrop $drawing '#FFFFFF' 0 0 1000 588
    Label $drawing 'Ornek / Balanced' 26 '#18181B' 24 14
    $modes = 'color-light','color-dark','mono-light','mono-dark'
    $captions = 'Light','Dark','Monochrome light','Monochrome dark'
    for ($i=0; $i -lt $modes.Length; $i++) {
        $palette = $palettes[$modes[$i]]
        $x = 24 + 480 * ($i % 2)
        $y = 58 + 256 * [Math]::Floor($i/2)
        Backdrop $drawing $palette.bg $x $y 472 246
        Label $drawing $captions[$i] 15 $palette.study ($x+18) ($y+13)
        Paint $drawing @(Get-Parts $null $palette 'icon') ($x+18) ($y+52) 1.52
        Paint $drawing @(Get-Parts $selected $palette 'wordmark') ($x+112) ($y+44) 1.42
        Paint $drawing @(Get-Parts $selected $palette 'lockup') ($x+112) ($y+113) 1.16
        $bar = if ($i % 2) { '#1E2027' } else { '#F1F2F5' }
        Backdrop $drawing $bar ($x+18) ($y+187) 436 43
        Paint $drawing @(Get-Parts $selected $palette 'lockup') ($x+27) ($y+192) .62
        Label $drawing 'Today     Practice' 12 $palette.study ($x+237) ($y+200)
        Paint $drawing @(Get-Parts $null $palette 'icon') ($x+421) ($y+201) (16/48)
    }
}
Write-Output $OutputDir
