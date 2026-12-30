// Real code only. scripts/verify-dev-quiz-answers.js runs every snippet and compares the output with `answer`.
window.DEV_QUESTIONS=[
{id:'js_null',category:'JavaScript',code:'typeof null',choices:['"null"','"object"','"undefined"'],answer:1},
{id:'js_sort',category:'JavaScript',code:'[10, 9, 1].sort()',choices:['[1, 9, 10]','[10, 9, 1]','[1, 10, 9]'],answer:2},
{id:'py_round',category:'Python',code:'round(2.5)',choices:['2','3','2.5'],answer:0},
{id:'js_banana',category:'JavaScript',code:"'b' + 'a' + +'a' + 'a'",choices:["'baaa'","'baNaNa'",'SyntaxError'],answer:1},
{id:'sql_null',category:'SQL',code:'SELECT NULL = NULL;',choices:['TRUE','FALSE','NULL'],answer:2},
{id:'py_default',category:'Python',code:'def add(x, box=[]):\n    box.append(x)\n    return box\n\nadd(1)\nadd(2)',choices:['[2]','[1, 2]','TypeError'],answer:1},
{id:'js_return',category:'JavaScript',code:'function answer() {\n  return\n    42;\n}\nanswer()',choices:['undefined','42','SyntaxError'],answer:0},
{id:'js_max',category:'JavaScript',code:'Math.max() < Math.min()',choices:['false','NaN','true'],answer:2},
{id:'py_rows',category:'Python',code:'rows = [[]] * 3\nrows[0].append(1)\nrows',choices:['[[1], [], []]','[[1], [1], [1]]','[[], [], [], 1]'],answer:1},
{id:'js_parse',category:'JavaScript',code:"['1', '2', '3'].map(parseInt)",choices:['[1, NaN, NaN]','[1, 2, 3]','[NaN, NaN, NaN]'],answer:0}
];
