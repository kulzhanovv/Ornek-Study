import type { ExamTopic } from "./exam-lessons";

export const followupTopics = {
  "sat-math": {
    id: "linear-systems",
    track: "sat-math",
    domain: "algebra",
    title: ["Системы линейных уравнений", "Сызықтық теңдеулер жүйелері", "Systems of linear equations"],
    goal: ["Найди два неизвестных по двум условиям, исключая одну переменную.", "Бір айнымалыны жойып, екі шарт бойынша екі белгісізді тап.", "Find two unknowns from two conditions by eliminating one variable."],
    minutes: 12,
    theory: [
      { text: ["Решение системы — пара чисел, которая выполняет оба уравнения одновременно. Если коэффициенты одной переменной одинаковы, вычти одно уравнение из другого. Эта переменная исчезнет.", "Жүйенің шешімі — екі теңдеуді бірдей қанағаттандыратын сандар жұбы. Бір айнымалының коэффициенттері бірдей болса, бір теңдеуді екіншісінен азайт. Сол айнымалы жойылады.", "A solution is a pair that satisfies both equations. If one variable has matching coefficients, subtract one equation from the other to eliminate it."] },
      { text: ["Если коэффициенты противоположны, сложи уравнения. При необходимости сначала умножь всё уравнение на число. Найденное значение подставь в любое из исходных уравнений и проверь пару в обоих.", "Коэффициенттер қарама-қарсы болса, теңдеулерді қос. Қажет болса, алдымен бүкіл теңдеуді бір санға көбейт. Табылған мәнді бастапқы теңдеулердің біріне қойып, жұпты екеуінде де тексер.", "Add the equations when the coefficients are opposites. Multiply an entire equation first if needed. Substitute the value you find and check the pair in both original equations."] },
    ],
    example: {
      prompt: ["Найди x и y.", "x пен y-ті тап.", "Find x and y."],
      formula: String.raw`\begin{cases}x+y=10\\2x+y=16\end{cases}`,
      steps: [
        { text: ["Вычти первое уравнение из второго. Слева y − y = 0, а справа 16 − 10 = 6.", "Екінші теңдеуден біріншісін азайт. Сол жақта y − y = 0, оң жақта 16 − 10 = 6.", "Subtract the first equation from the second. The y terms cancel and 16 − 10 = 6."], formula: "x=6" },
        { text: ["Подставь x в первое уравнение. Проверка во втором даёт 12 + 4 = 16.", "x-ті бірінші теңдеуге қой. Екіншісінде 12 + 4 = 16 шығады.", "Substitute x into the first equation. The second equation checks: 12 + 4 = 16."], formula: "y=10-6=4" },
      ],
    },
    practice: [
      {
        id: "study-sat-systems-add-v1",
        prompt: ["Найди x.", "x-ті тап.", "Find x."],
        formula: String.raw`\begin{cases}x+y=9\\x-y=3\end{cases}`,
        answer: 6,
        hint: ["Сложи уравнения. Что получится из +y и −y?", "Теңдеулерді қос. +y пен −y-тің қосындысы қандай?", "Add the equations. What happens to +y and −y?"],
        steps: [
          { text: ["Сложи левые и правые части. Переменная y исчезнет.", "Сол және оң жақтарды қос. y айнымалысы жойылады.", "Add the left sides and the right sides. The y terms cancel."], formula: "2x=12" },
          { text: ["Раздели на 2. Тогда y = 3 и исходные равенства выполняются.", "2-ге бөл. Сонда y = 3, бастапқы теңдіктер орындалады.", "Divide by 2. Then y = 3, and the pair satisfies both equations."], formula: "x=6" },
        ],
      },
      {
        id: "study-sat-systems-tickets-v1",
        prompt: ["Обычный билет стоит $2, билет с программой — $5. За 9 билетов заплатили $30. Сколько билетов с программой купили?", "Кәдімгі билет $2, бағдарламасы бар билет $5 тұрады. 9 билетке $30 төленді. Бағдарламасы бар неше билет алынды?", "Standard tickets cost $2 and tickets with a program cost $5. Nine tickets cost $30. How many included a program?"],
        answer: 4,
        hint: ["Если x и y — количества билетов, то x + y = 9 и 2x + 5y = 30. Как получить 2x из первого уравнения?", "x пен y билеттер саны болса, x + y = 9 және 2x + 5y = 30. Бірінші теңдеуден 2x-ті қалай алуға болады?", "With counts x and y, x + y = 9 and 2x + 5y = 30. How can you make a 2x term in the first equation?"],
        steps: [
          { text: ["Умножь первое уравнение на 2 целиком.", "Бірінші теңдеудің екі жағын 2-ге көбейт.", "Multiply the entire first equation by 2."], formula: "2x+2y=18" },
          { text: ["Вычти это уравнение из уравнения стоимости. Получишь 3y = 12. Значит, с программой купили 4 билета.", "Осы теңдеуді құн теңдеуінен азайт. 3y = 12 шығады. Демек, бағдарламасы бар 4 билет алынған.", "Subtract it from the cost equation. You get 3y = 12, so four tickets included a program."], formula: "y=(30-18)/(5-2)=4" },
        ],
      },
    ],
    check: [
      {
        id: "study-sat-systems-subtract-v1",
        prompt: ["Найди x.", "x-ті тап.", "Find x."],
        formula: String.raw`\begin{cases}2x+y=13\\x+y=8\end{cases}`,
        answer: 5,
        steps: [
          { text: ["Вычти второе уравнение из первого, чтобы убрать y.", "y-ті жою үшін бірінші теңдеуден екіншісін азайт.", "Subtract the second equation from the first to eliminate y."], formula: "x=13-8=5" },
          { text: ["Из второго уравнения y = 3. Подставь пару в первое для проверки.", "Екінші теңдеуден y = 3. Тексеру үшін жұпты бірінші теңдеуге қой.", "The second equation gives y = 3. Substitute the pair to check the first equation."], formula: "2\cdot5+3=13" },
        ],
      },
      {
        id: "study-sat-systems-pair-v1",
        prompt: ["Найди y.", "y-ті тап.", "Find y."],
        formula: String.raw`\begin{cases}3x+2y=18\\x+2y=10\end{cases}`,
        answer: 3,
        steps: [
          { text: ["Разность уравнений оставляет только 2x.", "Теңдеулердің айырмасында тек 2x қалады.", "Subtracting the equations leaves only 2x."], formula: "2x=8,\quad x=4" },
          { text: ["Подставь 4 во второе уравнение и реши его для y.", "Екінші теңдеуге 4-ті қойып, y-ті тап.", "Substitute 4 in the second equation and solve for y."], formula: "2y=10-4=6,\quad y=3" },
        ],
      },
    ],
    quickCheck: [
      { prompt: ["Найди x.", "x-ті тап.", "Find x."], formula: String.raw`\begin{cases}x+y=8\\x-y=2\end{cases}`, answer: 5 },
      { prompt: ["Найди y.", "y-ті тап.", "Find y."], formula: String.raw`\begin{cases}2x+y=14\\x+y=9\end{cases}`, answer: 4 },
    ],
  },
  "unt-profile": {
    id: "quadratic-inequalities",
    track: "unt-profile",
    domain: "equations",
    title: ["Квадратные неравенства", "Квадрат теңсіздіктер", "Quadratic inequalities"],
    goal: ["Найди интервалы нужного знака и реши, входят ли граничные точки.", "Қажетті таңба аралықтарын тап және шеткі нүктелердің кіретінін анықта.", "Find intervals of the required sign and decide which endpoints are included."],
    minutes: 14,
    theory: [
      { text: ["Перенеси всё в левую часть и найди нули полученного трёхчлена. Между соседними нулями выражение сохраняет знак. Подставь по одному числу из каждого интервала или определи знак множителей.", "Барлығын сол жаққа шығар да, үшмүшенің нөлдерін тап. Көршілес нөлдердің арасында өрнектің таңбасы өзгермейді. Әр аралықтан бір сан қой немесе көбейткіштердің таңбасын анықта.", "Move everything to the left and find the zeros of the quadratic. Its sign stays constant between consecutive zeros. Test one value from each interval or inspect the signs of the factors."] },
      { text: ["При строгом знаке < или > нули не входят в ответ. При ≤ или ≥ нули входят — в них левая часть равна нулю.", "< немесе > қатаң белгісі болса, нөлдер жауапқа кірмейді. ≤ немесе ≥ болса, кіреді, өйткені ол нүктелерде сол жақ нөлге тең.", "Strict inequalities exclude the zeros. With ≤ or ≥, include them because the expression is zero there."] },
    ],
    example: {
      prompt: ["Найди все x, для которых трёхчлен отрицателен.", "Үшмүше теріс болатын барлық x мәндерін тап.", "Find all x for which the quadratic is negative."],
      formula: "x^2-5x+6<0",
      steps: [
        { text: ["Разложи трёхчлен. Границы интервалов получаются из x − 2 = 0 и x − 3 = 0.", "Үшмүшені көбейткіштерге жікте. Аралық шекаралары x − 2 = 0 және x − 3 = 0 теңдеулерінен шығады.", "Factor the quadratic. The boundaries occur at x − 2 = 0 and x − 3 = 0."], formula: "(x-2)(x-3)<0" },
        { text: ["Слева от 2 оба множителя отрицательны. Справа от 3 оба положительны. Только между 2 и 3 их знаки различаются. Концы не включаем, так как знак строгий.", "2-нің сол жағында екі көбейткіш те теріс, 3-тің оң жағында екеуі де оң. Тек 2 мен 3 арасында таңбалары әртүрлі. Белгі қатаң, сондықтан шеткі нүктелер кірмейді.", "Both factors are negative below 2 and positive above 3. They have opposite signs only between 2 and 3. The strict inequality excludes the endpoints."], formula: "2<x<3" },
      ],
    },
    practice: [
      {
        id: "study-unt-inequality-inclusive-v1",
        prompt: ["Сколько целых чисел удовлетворяет неравенству?", "Теңсіздікті неше бүтін сан қанағаттандырады?", "How many integers satisfy the inequality?"],
        formula: String.raw`x^2-7x+12\le0`,
        answer: 2,
        hint: ["Нули равны 3 и 4. Проверь, разрешает ли знак ≤ включить их.", "Нөлдері 3 пен 4. ≤ белгісі оларды қосуға бола ма, соны тексер.", "The zeros are 3 and 4. Does the ≤ sign include them?"],
        steps: [
          { text: ["Разложи трёхчлен. Произведение отрицательно между 3 и 4, равно нулю на концах.", "Үшмүшені жікте. Көбейтінді 3 пен 4 арасында теріс, шеттерінде нөл.", "Factor the quadratic. Its product is negative between 3 and 4 and zero at the endpoints."], formula: String.raw`(x-3)(x-4)\le0\quad\Longrightarrow\quad 3\le x\le4` },
          { text: ["Включаем обе границы. Целые решения — 3 и 4, всего два.", "Екі шекара да кіреді. Бүтін шешімдер 3 пен 4, барлығы екеу.", "Include both endpoints. The integer solutions are 3 and 4, so there are two."] },
        ],
      },
      {
        id: "study-unt-inequality-least-v1",
        prompt: ["Найди наименьшее целое решение.", "Ең кіші бүтін шешімді тап.", "Find the least integer solution."],
        formula: "x^2-2x-3<0",
        answer: 0,
        hint: ["Множители x + 1 и x − 3. Когда их знаки разные?", "Көбейткіштер x + 1 және x − 3. Олардың таңбалары қашан әртүрлі?", "The factors are x + 1 and x − 3. When do they have opposite signs?"],
        steps: [
          { text: ["Множители имеют разные знаки строго между −1 и 3.", "Көбейткіштердің таңбалары −1 мен 3-тің арасында ғана әртүрлі.", "The factors have opposite signs strictly between −1 and 3."], formula: "(x+1)(x-3)<0" },
          { text: ["Граница −1 исключена. Следующее целое число — 0.", "−1 шекарасы кірмейді. Келесі бүтін сан — 0.", "The endpoint −1 is excluded. The next integer is 0."], formula: "-1<0<3" },
        ],
      },
    ],
    check: [
      {
        id: "study-unt-inequality-count-v1",
        prompt: ["Сколько целых решений имеет неравенство?", "Теңсіздіктің неше бүтін шешімі бар?", "How many integer solutions does the inequality have?"],
        formula: String.raw`x^2-x-6\le0`,
        answer: 6,
        steps: [
          { text: ["Разложи на (x − 3)(x + 2). Выражение неположительно от −2 до 3 включительно.", "(x − 3)(x + 2) түріне жікте. Өрнек −2-ден 3-ке дейін, шекараларымен бірге, оң емес.", "Factor as (x − 3)(x + 2). The expression is nonpositive from −2 to 3, endpoints included."], formula: String.raw`-2\le x\le3` },
          { text: ["Посчитай целые числа вместе с обеими границами.", "Екі шекараны да қосып, бүтін сандарды сана.", "Count the integers including both endpoints."], formula: "3-(-2)+1=6" },
        ],
      },
      {
        id: "study-unt-inequality-negative-a-v1",
        prompt: ["Найди единственное целое решение.", "Жалғыз бүтін шешімді тап.", "Find the only integer solution."],
        formula: "-x^2+6x-8>0",
        answer: 3,
        steps: [
          { text: ["Умножь обе части на −1. Знак неравенства меняет направление.", "Екі жақты −1-ге көбейт. Теңсіздік белгісінің бағыты өзгереді.", "Multiply both sides by −1. Reverse the inequality sign."], formula: "x^2-6x+8<0" },
          { text: ["Разложи на (x − 2)(x − 4). Отрицательная область строго между 2 и 4. Единственное целое — 3.", "(x − 2)(x − 4) түріне жікте. Теріс аралық 2 мен 4-тің арасында, шекаралар кірмейді. Жалғыз бүтін сан — 3.", "Factor as (x − 2)(x − 4). The expression is negative strictly between 2 and 4. The only integer is 3."], formula: "2<x<4" },
        ],
      },
    ],
    quickCheck: [
      { prompt: ["Найди единственное целое решение.", "Жалғыз бүтін шешімді тап.", "Find the only integer solution."], formula: "x^2-4x+3<0", answer: 2 },
      { prompt: ["Сколько целых решений?", "Неше бүтін шешім бар?", "How many integer solutions are there?"], formula: String.raw`x^2-9\le0`, answer: 7 },
    ],
  },
  "unt-literacy": {
    id: "proportions",
    track: "unt-literacy",
    domain: "quantitative",
    title: ["Пропорции и скорость", "Пропорциялар және жылдамдық", "Proportions and speed"],
    goal: ["Найди значение на одну единицу и используй его в задачах на цену, масштаб и скорость.", "Бір бірлікке тиесілі мәнді тауып, оны баға, масштаб және жылдамдық есептерінде қолдан.", "Find a unit rate and use it in price, scale, and speed questions."],
    minutes: 12,
    theory: [
      { text: ["Если одна величина растёт во столько же раз, во сколько растёт другая, отношение величин постоянно. Цена за штуку — общая цена, делённая на количество одинаковых предметов.", "Бір шама екіншісімен бірдей есе өссе, шамалардың қатынасы тұрақты. Бір заттың бағасы — жалпы құнды бірдей заттар санына бөлгендегі мән.", "When one quantity scales by the same factor as another, their ratio stays constant. The unit price is the total price divided by the number of identical items."] },
      { text: ["В задачах на постоянную скорость сравнивай значения в одинаковых единицах. Чтобы найти км/ч, сначала переведи минуты в долю часа, затем раздели километры на часы.", "Тұрақты жылдамдық есептерінде шамаларды бірдей бірліктермен салыстыр. Км/сағ табу үшін минуттарды сағатқа айналдырып, қашықтықты уақытқа бөл.", "Use consistent units in constant-speed questions. For km/h, convert minutes to hours and divide kilometers by hours."] },
    ],
    example: {
      prompt: ["Три одинаковые коробки стоят 3 600 ₸. Сколько стоят пять таких коробок?", "Үш бірдей қорап 3 600 ₸ тұрады. Осындай бес қорап неше теңге тұрады?", "Three identical boxes cost ₸3,600. How much do five cost?"],
      steps: [
        { text: ["Раздели общую цену на 3, чтобы узнать цену одной коробки.", "Бір қораптың бағасын табу үшін жалпы құнды 3-ке бөл.", "Divide the total by 3 to find one box’s price."], formula: "3600/3=1200" },
        { text: ["Пять коробок стоят в пять раз больше одной.", "Бес қорап бір қораптан бес есе қымбат.", "Five boxes cost five times the unit price."], formula: String.raw`1200\cdot5=6000` },
      ],
    },
    practice: [
      {
        id: "study-unt-proportion-unit-v1",
        prompt: ["Четыре одинаковые тетради стоят 1 200 ₸. Сколько тенге стоят семь тетрадей?", "Төрт бірдей дәптер 1 200 ₸ тұрады. Жеті дәптер неше теңге тұрады?", "Four identical notebooks cost ₸1,200. How much do seven cost in tenge?"],
        answer: 2100,
        hint: ["Сначала найди стоимость одной тетради.", "Алдымен бір дәптердің бағасын тап.", "Find the price of one notebook first."],
        steps: [
          { text: ["Одна тетрадь стоит 1 200 / 4 = 300 ₸.", "Бір дәптер 1 200 / 4 = 300 ₸ тұрады.", "One notebook costs 1,200 / 4 = ₸300."], formula: "1200/4=300" },
          { text: ["Умножь цену одной тетради на семь.", "Бір дәптердің бағасын жетіге көбейт.", "Multiply the unit price by seven."], formula: String.raw`300\cdot7=2100` },
        ],
      },
      {
        id: "study-unt-proportion-speed-v1",
        prompt: ["Велосипедист проехал 36 км за 1,5 часа. Сколько километров он проедет за 2,5 часа с той же скоростью?", "Велосипедші 1,5 сағатта 36 км жүрді. Сол жылдамдықпен 2,5 сағатта неше км жүреді?", "A cyclist covers 36 km in 1.5 hours. How far in kilometers will they travel in 2.5 hours at the same speed?"],
        answer: 60,
        hint: ["Сколько километров велосипедист проезжает за один час?", "Велосипедші бір сағатта неше километр жүреді?", "How many kilometers does the cyclist cover in one hour?"],
        steps: [
          { text: ["Раздели километры на часы. Скорость равна 24 км/ч.", "Километрді сағатқа бөл. Жылдамдық 24 км/сағ.", "Divide kilometers by hours to get 24 km/h."], formula: "36/1.5=24" },
          { text: ["Для расстояния умножь скорость на новое время.", "Қашықтықты табу үшін жылдамдықты жаңа уақытқа көбейт.", "Multiply the speed by the new time to get the distance."], formula: String.raw`24\cdot2.5=60` },
        ],
      },
    ],
    check: [
      {
        id: "study-unt-proportion-map-v1",
        prompt: ["На карте 2 см соответствуют 5 км. Скольким километрам соответствуют 6 см?", "Картада 2 см 5 км-ге сәйкес. 6 см неше километрге сәйкес?", "On a map, 2 cm represents 5 km. How many kilometers does 6 cm represent?"],
        answer: 15,
        steps: [
          { text: ["Один сантиметр соответствует 2,5 км.", "Бір сантиметр 2,5 км-ге сәйкес.", "One centimeter represents 2.5 km."], formula: "5/2=2.5" },
          { text: ["Умножь расстояние на сантиметр на 6.", "Бір сантиметрге сәйкес қашықтықты 6-ға көбейт.", "Multiply the kilometers per centimeter by 6."], formula: String.raw`2.5\cdot6=15` },
        ],
      },
      {
        id: "study-unt-proportion-time-v1",
        prompt: ["Пешеход проходит 6 км за 72 минуты. Сколько минут займут 10 км с той же скоростью?", "Жаяу адам 6 км-ді 72 минутта өтеді. Сол жылдамдықпен 10 км-ге неше минут кетеді?", "A walker covers 6 km in 72 minutes. How many minutes will 10 km take at the same speed?"],
        answer: 120,
        steps: [
          { text: ["Здесь нужен ответ в минутах, поэтому удобно найти минуты на километр.", "Жауап минутпен сұралғандықтан, бір километрге кететін минутты тап.", "The answer is in minutes, so work in minutes per kilometer."], formula: "72/6=12" },
          { text: ["На каждый километр уходит 12 минут. Умножь на 10.", "Әр километрге 12 минут кетеді. Оны 10-ға көбейт.", "Each kilometer takes 12 minutes. Multiply by 10."], formula: String.raw`12\cdot10=120` },
        ],
      },
    ],
    quickCheck: [
      { prompt: ["Четыре одинаковых предмета стоят 2 400 ₸. Сколько тенге стоят шесть таких предметов?", "Төрт бірдей зат 2 400 ₸ тұрады. Осындай алты зат неше теңге тұрады?", "Four identical items cost ₸2,400. How much do six cost in tenge?"], answer: 3600 },
      { prompt: ["Транспорт проехал 18 км за 45 минут. Найди среднюю скорость в км/ч.", "Көлік 45 минутта 18 км жүрді. Орташа жылдамдықты км/сағ-пен тап.", "A vehicle travels 18 km in 45 minutes. What is its average speed in km/h?"], answer: 24 },
    ],
  },
} satisfies Record<string, ExamTopic>;
