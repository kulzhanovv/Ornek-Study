# Run on Windows PowerShell with WPF available.
param(
    [string]$PublicDir = (Join-Path $PSScriptRoot '../public/brand'),
    [string]$OutputDir = (Join-Path $PSScriptRoot '../../ornek-brand')
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore,PresentationFramework,WindowsBase
$invariant = [Globalization.CultureInfo]::InvariantCulture
$utf8 = New-Object System.Text.UTF8Encoding($false)
$concepts = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'concepts.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$sizes = 16,24,32,48,64,128,180,192,256,512
$styles = [ordered]@{
    blueLight = @{ label='blue-light'; fg='#202735'; accent='#4869AC'; bg='#F5F5F7' }
    blueDark = @{ label='blue-dark'; fg='#F4F4F5'; accent='#96B3F1'; bg='#141519' }
    monoLight = @{ label='mono-light'; fg='#18181B'; accent='#18181B'; bg='#FFFFFF' }
    monoDark = @{ label='mono-dark'; fg='#F4F4F5'; accent='#F4F4F5'; bg='#141519' }
    transparent = @{ label='transparent'; fg='#18181B'; accent='#18181B'; bg=$null }
}
function Write-Text($path, $value) {
    [IO.File]::WriteAllText($path, $value + [Environment]::NewLine, $utf8)
}
function New-Brush($hex) {
    [Windows.Media.SolidColorBrush]::new([Windows.Media.ColorConverter]::ConvertFromString($hex))
}
function Get-Ink($part, $style) {
    if ($part.accent) { $style.accent } else { $style.fg }
}
function Get-SvgPaths($concept, $style) {
    ($concept.paths | ForEach-Object {
        '<path fill="{0}" fill-rule="evenodd" d="{1}"/>' -f (Get-Ink $_ $style), $_.d
    }) -join ''
}
function Get-Vector($concept, $style, [bool]$tile) {
    $surface = ''
    if ($tile) { $surface = '<rect width="48" height="48" rx="10" fill="{0}"/>' -f $style.bg }
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">{0}{1}</svg>' -f $surface, (Get-SvgPaths $concept $style)
}
function New-PixelDrawing([int]$w, [int]$h, [scriptblock]$paint) {
    $visual = [Windows.Media.DrawingVisual]::new()
    $drawing = $visual.RenderOpen()
    try { & $paint $drawing } finally { $drawing.Close() }
    $bitmap = [Windows.Media.Imaging.RenderTargetBitmap]::new($w,$h,96,96,[Windows.Media.PixelFormats]::Pbgra32)
    $bitmap.Render($visual)
    $encoder = [Windows.Media.Imaging.PngBitmapEncoder]::new()
    $encoder.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($bitmap))
    $stream = [IO.MemoryStream]::new()
    try { $encoder.Save($stream); return ,$stream.ToArray() } finally { $stream.Dispose() }
}
function Draw-Mark($drawing, $concept, $style, [double]$x, [double]$y, [double]$scale) {
    $drawing.PushTransform([Windows.Media.TranslateTransform]::new($x,$y))
    $drawing.PushTransform([Windows.Media.ScaleTransform]::new($scale,$scale))
    foreach ($part in $concept.paths) {
        $geometry = [Windows.Media.Geometry]::Parse('F0 ' + $part.d)
        $drawing.DrawGeometry((New-Brush (Get-Ink $part $style)), $null, $geometry)
    }
    $drawing.Pop()
    $drawing.Pop()
}
function New-IconPng($concept, $style, [int]$size) {
    New-PixelDrawing $size $size {
        param($drawing)
        if ($style.bg) {
            $drawing.DrawRectangle((New-Brush $style.bg),$null,[Windows.Rect]::new(0,0,$size,$size))
        }
        Draw-Mark $drawing $concept $style 0 0 ($size/48.0)
    }
}
function Write-Ico($path, $frames) {
    $stream = [IO.File]::Create($path)
    try {
        $writer = [IO.BinaryWriter]::new($stream)
        $writer.Write([uint16]0)
        $writer.Write([uint16]1)
        $writer.Write([uint16]$frames.Count)
        $offset = 6 + 16 * $frames.Count
        foreach ($frame in $frames) {
            $writer.Write([byte]$frame.size)
            $writer.Write([byte]$frame.size)
            $writer.Write([uint16]0)
            $writer.Write([uint16]1)
            $writer.Write([uint16]32)
            $writer.Write([uint32]$frame.data.Length)
            $writer.Write([uint32]$offset)
            $offset += $frame.data.Length
        }
        foreach ($frame in $frames) { $writer.Write([byte[]]$frame.data) }
        $writer.Flush()
    } finally { $stream.Dispose() }
}
function New-Label($text, $size, $hex, $weight) {
    $typeface = [Windows.Media.Typeface]::new(
        [Windows.Media.FontFamily]::new('Segoe UI'),
        [Windows.FontStyles]::Normal, $weight, [Windows.FontStretches]::Normal
    )
    [Windows.Media.FormattedText]::new($text,$invariant,[Windows.FlowDirection]::LeftToRight,
        $typeface,$size,(New-Brush $hex),1.0)
}
function Get-Lockup($concept, $style, [bool]$compact, [bool]$editable) {
    $iconX = if ($compact) { 4 } else { 8 }
    $iconY = if ($compact) { 6 } else { 4 }
    $scale = if ($compact) { 0.58 } else { 1 }
    $width = if ($compact) { 130 } else { 246 }
    $height = if ($compact) { 40 } else { 56 }
    $textX = if ($compact) { 37 } else { 62 }
    $fontSize = if ($compact) { 17 } else { 30 }
    $word = New-Label 'Ornek Study' $fontSize $style.fg ([Windows.FontWeights]::SemiBold)
    $textY = ($height - $word.Height) / 2
    if ($editable) {
        $wordShape = '<text x="{0}" y="{1}" font-family="Segoe UI, Arial, sans-serif" font-size="{2}" font-weight="600" fill="{3}">Ornek Study</text>' -f $textX, ([Math]::Round($textY + $word.Baseline,2)), $fontSize, $style.fg
    } else {
        $geometry = $word.BuildGeometry([Windows.Point]::new($textX,$textY)).GetOutlinedPathGeometry()
        $shape = ($geometry.ToString($invariant) -replace '^F[01]\s*','')
        $rule = if ($geometry.FillRule -eq [Windows.Media.FillRule]::Nonzero) { 'nonzero' } else { 'evenodd' }
        $wordShape = '<path fill="{0}" fill-rule="{1}" d="{2}"/>' -f $style.fg,$rule,$shape
    }
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {0} {1}" role="img" aria-label="Ornek Study"><g transform="translate({2} {3}) scale({4})">{5}</g>{6}</svg>' -f $width,$height,$iconX,$iconY,$scale,(Get-SvgPaths $concept $style),$wordShape
}

$PublicDir = [IO.Path]::GetFullPath($PublicDir)
$OutputDir = [IO.Path]::GetFullPath($OutputDir)
New-Item -ItemType Directory -Path (Join-Path $PublicDir 'assets'), $OutputDir -Force | Out-Null
foreach ($concept in $concepts) {
    foreach ($name in $styles.Keys) {
        $style = $styles[$name]
        Write-Text (Join-Path $PublicDir "assets/$($concept.id)-$($style.label).svg") (Get-Vector $concept $style $false)
    }
    foreach ($name in 'blueLight','blueDark','monoLight','monoDark') {
        $style = $styles[$name]
        Write-Text (Join-Path $PublicDir "assets/$($concept.id)-$($style.label)-tile.svg") (Get-Vector $concept $style $true)
        Write-Text (Join-Path $PublicDir "assets/$($concept.id)-$($style.label)-nav.svg") (Get-Lockup $concept $style $true $false)
    }
    if (!$concept.finalist) { continue }

    $out = Join-Path $OutputDir $concept.id
    New-Item -ItemType Directory -Path $out -Force | Out-Null
    foreach ($name in 'transparent','blueLight','blueDark') {
        $style = $styles[$name]
        $pngDir = Join-Path $out "png/$($style.label)"
        New-Item -ItemType Directory -Path $pngDir -Force | Out-Null
        Write-Text (Join-Path $out "icon-$($style.label).svg") (Get-Vector $concept $style $false)
        foreach ($size in $sizes) {
            [IO.File]::WriteAllBytes((Join-Path $pngDir "$size.png"), (New-IconPng $concept $style $size))
        }
    }
    foreach ($name in 'monoLight','monoDark') {
        $style = $styles[$name]
        Write-Text (Join-Path $out "icon-$($style.label).svg") (Get-Vector $concept $style $false)
    }
    foreach ($name in 'blueLight','blueDark') {
        $style = $styles[$name]
        Write-Text (Join-Path $out "app-$($style.label).svg") (Get-Vector $concept $style $true)
        Write-Text (Join-Path $out "wordmark-$($style.label).svg") (Get-Lockup $concept $style $false $false)
        Write-Text (Join-Path $out "navbar-$($style.label).svg") (Get-Lockup $concept $style $true $false)
    }
    Write-Text (Join-Path $out 'wordmark-editable.svg') (Get-Lockup $concept $styles.blueLight $false $true)
    Write-Text (Join-Path $out 'favicon.svg') (Get-Vector $concept $styles.blueDark $true)
    $frames = foreach ($size in 16,32,48) {
        @{ size=$size; data=(New-IconPng $concept $styles.blueDark $size) }
    }
    Write-Ico (Join-Path $out 'favicon.ico') $frames
}
$board = New-PixelDrawing 1400 580 {
    param($drawing)
    $drawing.DrawRectangle((New-Brush '#F5F5F7'),$null,[Windows.Rect]::new(0,0,1400,580))
    $drawing.DrawText((New-Label 'Ornek Study' 43 '#18181B' ([Windows.FontWeights]::SemiBold)),[Windows.Point]::new(44,31))
    $drawing.DrawText((New-Label 'Logo concepts' 21 '#50535F' ([Windows.FontWeights]::Normal)),[Windows.Point]::new(46,90))
    $ids = 'Section','Shift','Node','Rhythm','Proportion'
    for ($i = 0; $i -lt $concepts.Count; $i++) {
        $concept = $concepts[$i]
        $x = 44 + 266*$i
        $drawing.DrawRoundedRectangle((New-Brush '#FFFFFF'),$null,[Windows.Rect]::new($x,148,248,372),13,13)
        $drawing.DrawText((New-Label $ids[$i] 21 '#18181B' ([Windows.FontWeights]::SemiBold)),[Windows.Point]::new($x+16,164))
        Draw-Mark $drawing $concept $styles.blueLight ($x+61) 204 2.6
        $drawing.DrawRoundedRectangle((New-Brush '#141519'),$null,[Windows.Rect]::new($x+16,341,216,111),9,9)
        Draw-Mark $drawing $concept $styles.blueDark ($x+81) 354 1.8
        $markerX = $x + 21
        foreach ($size in 16,24,32,48) {
            Draw-Mark $drawing $concept $styles.monoLight $markerX (485-$size/2) ($size/48.0)
            $markerX += $size + 23
        }
    }
}
[IO.File]::WriteAllBytes((Join-Path $OutputDir 'comparison.png'),$board)
Write-Host "Brand assets: $OutputDir"

