import type { ExamTopic } from "./exam-lessons";

export const thirdTopics = {
  "sat-math": {
    id: "linear-functions",
    track: "sat-math",
    domain: "algebra",
    title: ["Прямые и их наклон", "Түзулер және олардың көлбеулігі", "Lines and their slope"],
    goal: ["Узнай, как найти наклон прямой по двум точкам и прочитать его в формуле.", "Екі нүкте арқылы түзудің көлбеулігін тап және оны формуладан оқы.", "Find a line’s slope from two points and read it from an equation."],
    minutes: 10,
    theory: [
      { text: ["Наклон показывает, на сколько меняется y, когда x увеличивается на 1. Например, если за 2 шага вправо прямая поднимается на 6, то за один шаг она поднимается на 3.", "Көлбеулік x 1-ге өскенде y қаншаға өзгеретінін көрсетеді. Оңға 2 қадамда түзу 6-ға көтерілсе, бір қадамда 3-ке көтеріледі.", "Slope is the change in y when x increases by 1. If moving 2 units to the right makes the line rise by 6, it rises by 3 for each unit."], formula: "m=6/2=3" },
      { text: ["Вычти координаты точек в одинаковом порядке и раздели изменение y на изменение x. Если формула уже записана как y = mx + b, то m — наклон, а b — значение y при x = 0.", "Координаталарды бірдей ретпен азайтып, y өзгерісін x өзгерісіне бөл. y = mx + b түрінде m — көлбеулік, b — x = 0 кезіндегі y мәні.", "Subtract the coordinates in the same order and divide the change in y by the change in x. In y = mx + b, m is the slope and b is the value of y at x = 0."], formula: "m=(y_2-y_1)/(x_2-x_1)" },
    ],
    example: {
      prompt: ["Найди наклон прямой через точки (1; 7) и (4; 1).", "(1; 7) және (4; 1) нүктелері арқылы өтетін түзудің көлбеулігін тап.", "Find the slope through (1, 7) and (4, 1)."],
      steps: [
        { text: ["От первой точки ко второй x вырос на 3, а y уменьшился на 6. Значит, при движении вправо прямая спускается.", "Бірінші нүктеден екіншісіне өткенде x 3-ке өсті, y 6-ға кеміді. Демек, оңға қарай түзу төмендейді.", "From the first point to the second, x increases by 3 and y decreases by 6, so the line slopes down to the right."], formula: "4-1=3,\\qquad1-7=-6" },
        { text: ["Раздели −6 на 3. Получится −2: на каждый шаг вправо y уменьшается на 2.", "−6-ны 3-ке бөл. −2 шығады: оңға әр қадамда y 2-ге кемиді.", "Divide −6 by 3. The slope is −2, so y falls by 2 for each unit to the right."], formula: "m=-6/3=-2" },
      ],
    },
    practice: [
      {
        id: "study-sat-slope-points-v1",
        prompt: ["Найди наклон через точки (2; 3) и (6; 11).", "(2; 3) және (6; 11) нүктелері арқылы өтетін түзудің көлбеулігін тап.", "Find the slope through (2, 3) and (6, 11)."],
        answer: 2,
        hint: ["На сколько изменился y? На сколько изменился x?", "y қаншаға өзгерді? x қаншаға өзгерді?", "How much did y change? How much did x change?"],
        steps: [
          { text: ["Вычти координаты. y увеличился на 8, x — на 4.", "Координаталарды азайт. y 8-ге, x 4-ке өсті.", "Subtract the coordinates. y rose by 8 and x rose by 4."], formula: "11-3=8,\\qquad6-2=4" },
          { text: ["Раздели изменение y на изменение x.", "y өзгерісін x өзгерісіне бөл.", "Divide the change in y by the change in x."], formula: "m=8/4=2" },
        ],
      },
    ],
    check: [
      {
        id: "study-sat-slope-rearrange-v1",
        prompt: ["Найди наклон прямой.", "Түзудің көлбеулігін тап.", "What is the slope of the line?"],
        formula: "2y+6x=10",
        answer: -3,
        steps: [
          { text: ["Вычти 6x из обеих частей и раздели обе части на 2.", "Екі жақтан 6x-ті азайт та, екі жақты 2-ге бөл.", "Subtract 6x from both sides and divide by 2."], formula: "y=-3x+5" },
          { text: ["При росте x на 1 значение y уменьшается на 3. Наклон равен −3.", "x 1-ге өскенде y 3-ке кемиді. Көлбеулік −3-ке тең.", "When x increases by 1, y falls by 3. The slope is −3."] },
        ],
      },
    ],
    quickCheck: [
      { prompt: ["Каков наклон прямой?", "Түзудің көлбеулігі неге тең?", "What is the slope of the line?"], formula: "y=4x-3", answer: 4 },
      { prompt: ["Найди наклон через точки (0; 5) и (2; 3).", "(0; 5) және (2; 3) нүктелері арқылы өтетін түзудің көлбеулігін тап.", "Find the slope through (0, 5) and (2, 3)."], answer: -1 },
    ],
  },
  "unt-profile": {
    id: "quadratic-vertex",
    track: "unt-profile",
    domain: "functions",
    title: ["Как найти вершину параболы", "Параболаның төбесін табу", "Finding a parabola’s vertex"],
    goal: ["Найди самую низкую или высокую точку параболы по её формуле.", "Формула арқылы параболаның ең төменгі не ең жоғарғы нүктесін тап.", "Find the lowest or highest point of a parabola from its equation."],
    minutes: 10,
    theory: [
      { text: ["Квадрат всегда больше или равен нулю. В выражении (x − h)² он равен нулю при x = h. В этот момент y = k, поэтому вершина находится в точке (h; k).", "Квадрат әрқашан нөлден үлкен не оған тең. (x − h)² өрнегі x = h кезінде нөлге тең. Сол кезде y = k, сондықтан төбе (h; k) нүктесінде.", "A square is always nonnegative. The square (x − h)² is zero when x = h. Then y = k, so the vertex is at (h, k)."], formula: "y=a(x-h)^2+k" },
      { text: ["Если перед квадратом положительное число, остальные точки выше вершины. Если отрицательное, остальные точки ниже.", "Квадрат алдындағы сан оң болса, қалған нүктелер төбеден жоғары. Теріс болса, олар төбеден төмен.", "If the coefficient of the square is positive, the other points are above the vertex. If it is negative, they are below it."] },
    ],
    example: {
      prompt: ["Найди вершину и определи, выше она всех остальных точек или ниже.", "Төбені тап та, оның басқа нүктелерден жоғары не төмен екенін анықта.", "Find the vertex and decide whether it is the highest or lowest point."],
      formula: "y=2(x-3)^2-4",
      steps: [
        { text: ["При x = 3 скобка равна нулю. Подставь это значение.", "x = 3 болғанда жақша нөлге тең. Осы мәнді орнына қой.", "The expression in parentheses is zero at x = 3. Substitute this value."], formula: "y=2\\cdot0^2-4=-4" },
        { text: ["Вершина — (3; −4). В остальных точках к −4 прибавляется положительное число, так что это самая низкая точка.", "Төбе — (3; −4). Қалған нүктелерде −4-ке оң сан қосылады, сондықтан бұл ең төменгі нүкте.", "The vertex is (3, −4). Everywhere else a positive number is added to −4, so this is the lowest point."] },
      ],
    },
    practice: [
      {
        id: "study-unt-vertex-sign-v1",
        prompt: ["Найди координату x вершины.", "Төбенің x координатасын тап.", "Find the x-coordinate of the vertex."],
        formula: "y=(x+2)^2+7",
        answer: -2,
        hint: ["Какое значение x превращает x + 2 в ноль?", "Қандай x мәнінде x + 2 нөлге айналады?", "What value of x makes x + 2 equal to zero?"],
        mistake: { answer: 2, note: ["Проверь знак: при x = 2 в скобке получается 4. Ноль получится при x = −2.", "Таңбаны тексер: x = 2 болса, жақшада 4 шығады. x = −2 болса, нөл шығады.", "Check the sign: x = 2 makes the expression 4. It becomes zero at x = −2."] },
        steps: [
          { text: ["Приравняй скобку к нулю и вычти 2.", "Жақшаны нөлге теңестіріп, 2-ні азайт.", "Set the parentheses equal to zero and subtract 2."], formula: "x+2=0\\quad\\Longrightarrow\\quad x=-2" },
          { text: ["В этой точке y = 7. Задание просит только координату x, поэтому введи −2.", "Бұл нүктеде y = 7. Тек x координатасы сұралғандықтан, −2 енгіз.", "Here y = 7. The question asks only for x, so enter −2."] },
        ],
      },
    ],
    check: [
      {
        id: "study-unt-vertex-max-v1",
        prompt: ["Найди наибольшее значение y.", "y-тің ең үлкен мәнін тап.", "Find the maximum value of y."],
        formula: "y=9-3(x+1)^2",
        answer: 9,
        steps: [
          { text: ["Из 9 вычитается неотрицательное число, поэтому y не может быть больше 9.", "9-дан теріс емес сан азайтылады, сондықтан y 9-дан үлкен бола алмайды.", "A nonnegative number is subtracted from 9, so y cannot exceed 9."] },
          { text: ["При x = −1 квадрат равен нулю и y достигает 9.", "x = −1 кезінде квадрат нөлге тең болып, y 9-ға жетеді.", "At x = −1 the square is zero, so y reaches 9."], formula: "y=9-3\\cdot0^2=9" },
        ],
      },
    ],
    quickCheck: [
      { prompt: ["Найди координату x вершины.", "Төбенің x координатасын тап.", "Find the x-coordinate of the vertex."], formula: "y=3(x-4)^2+1", answer: 4 },
      { prompt: ["Найди наименьшее значение y.", "y-тің ең кіші мәнін тап.", "Find the minimum value of y."], formula: "y=(x+2)^2-5", answer: -5 },
    ],
  },
  "unt-literacy": {
    id: "arithmetic-mean",
    track: "unt-literacy",
    domain: "data",
    title: ["Среднее арифметическое", "Арифметикалық орта", "Arithmetic mean"],
    goal: ["Посчитай среднее по нескольким числам и найди пропущенное число по среднему.", "Бірнеше санның ортасын есепте және орта бойынша жетіспейтін санды тап.", "Calculate the mean of several numbers and recover a missing value."],
    minutes: 8,
    theory: [
      { text: ["Среднее отвечает на вопрос: сколько досталось бы каждому, если разделить общую сумму поровну? Сложи числа и раздели сумму на количество чисел.", "Орта мына сұраққа жауап береді: жалпы соманы тең бөлсек, әрқайсысына қанша тиеді? Сандарды қосып, қосындыны олардың санына бөл.", "The mean is what each value would be if the total were shared equally. Add the numbers, then divide by how many there are."] },
      { text: ["Если известно среднее, можно восстановить сумму: умножь среднее на количество чисел. Чтобы найти пропущенное число, вычти из суммы все известные.", "Орта белгілі болса, оны сандар санына көбейтіп, қосындыны тап. Жетіспейтін санды табу үшін қосындыдан белгілі сандарды азайт.", "If you know the mean, multiply it by the count to recover the total. Then subtract the known values to find a missing one."] },
    ],
    example: {
      prompt: ["За три дня прочитали 12, 15 и 18 страниц. Сколько страниц в среднем прочитали за день?", "Үш күнде 12, 15 және 18 бет оқылды. Күніне орта есеппен неше бет оқылды?", "A reader finishes 12, 15, and 18 pages over three days. How many pages per day is that on average?"],
      steps: [
        { text: ["Сложи количество страниц за все три дня.", "Үш күндегі бет сандарын қос.", "Add the page counts for all three days."], formula: "12+15+18=45" },
        { text: ["Раздели на три дня. Это по 15 страниц в день в среднем.", "Үш күнге бөл. Орташа күніне 15 бет шығады.", "Divide by three days to get an average of 15 pages per day."], formula: "45/3=15" },
      ],
    },
    practice: [
      {
        id: "study-unt-mean-missing-v1",
        prompt: ["Среднее чисел 5, 7 и x равно 8. Найди x.", "5, 7 және x сандарының ортасы 8-ге тең. x-ті тап.", "The mean of 5, 7, and x is 8. Find x."],
        answer: 12,
        hint: ["Если среднее трёх чисел 8, чему равна их сумма?", "Үш санның ортасы 8 болса, олардың қосындысы қандай?", "If three numbers have a mean of 8, what is their total?"],
        steps: [
          { text: ["Умножь 8 на количество чисел. Сумма должна быть 24.", "8-ді сандар санына көбейт. Қосынды 24 болуы керек.", "Multiply 8 by the count. The total must be 24."], formula: "8\\cdot3=24" },
          { text: ["Вычти два известных числа.", "Белгілі екі санды азайт.", "Subtract the two known numbers."], formula: "x=24-5-7=12" },
        ],
      },
    ],
    check: [
      {
        id: "study-unt-mean-combined-v1",
        prompt: ["У трёх учеников средний результат 8 баллов. Четвёртый получил 12 баллов. Каков средний результат всех четверых?", "Үш оқушының орташа нәтижесі 8 балл. Төртінші оқушы 12 балл алды. Төртеуінің орташа нәтижесі қандай?", "Three students average 8 points. A fourth student scores 12. What is the mean score of all four?"],
        answer: 9,
        steps: [
          { text: ["У первых трёх вместе 24 балла. Прибавь 12 баллов четвёртого.", "Алғашқы үшеуінде барлығы 24 балл. Төртіншінің 12 балын қос.", "The first three have 24 points in total. Add the fourth student’s 12 points."], formula: "3\\cdot8+12=36" },
          { text: ["Теперь дели на четыре, ведь учеников четверо.", "Енді төртке бөл, себебі төрт оқушы бар.", "Now divide by four because there are four students."], formula: "36/4=9" },
        ],
      },
    ],
    quickCheck: [
      { prompt: ["Найди среднее чисел 3, 5 и 10.", "3, 5 және 10 сандарының ортасын тап.", "Find the mean of 3, 5, and 10."], answer: 6 },
      { prompt: ["Среднее чисел 10 и x равно 12. Найди x.", "10 мен x-тің ортасы 12-ге тең. x-ті тап.", "The mean of 10 and x is 12. Find x."], answer: 14 },
    ],
  },
} satisfies Record<string, ExamTopic>;
