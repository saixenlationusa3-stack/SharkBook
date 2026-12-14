'use strict';
// Keep the first categories in their original order for returning users.
const categoryGroups = [
  {
    餐饮:'food',交通:'bus',购物:'bag',日用:'basket',住房:'home',娱乐:'mic',医疗:'health',通讯:'call',
    学习:'cap',人情:'heart',饮品:'cup',蔬菜:'leaf',水果:'apple',零食:'snack',运动:'sport',服饰:'shirt',
    美容:'brush',居家:'sofa',孩子:'child',长辈:'elder',社交:'chat',旅行:'plane',烟酒:'wine',数码:'usb',
    汽车:'car',书籍:'book',宠物:'pet',礼金:'envelope',礼物:'gift',办公:'work',维修:'hammer',捐赠:'heart',
    彩票:'ticket',亲友:'family',快递:'box',还债:'repay',水电:'bolt',游戏:'fun',保险:'shield',早餐:'sun',
    外卖:'takeout',停车:'park',加油:'fuel',其他:'more'
  },
  {
    工资:'work',奖金:'coin',兼职:'clock',红包:'envelope',报销:'wallet',提成:'chart',补贴:'gift',退款:'repay',
    租金:'home',经营:'shop',稿费:'edit',收债:'save',二手:'box',礼金:'envelope',养老金:'elder',其他:'more'
  }
];
const cats=categoryGroups.map(g=>Object.keys(g));
const catIcon=Object.assign(Object.create(null),...categoryGroups);
Object.assign(shapes,{
 bell:'M5 16c2-3 1-5 2-9a5.3 5.3 0 0 1 10 0c1 4 0 6 2 9l1 1H4zM10 20q2 3 4 0M12 2v1',
 basket:'M2 9h20l-3 11H5zM6 9l4-6m8 6-4-6M9 13v3m6-3v3',
 mic:'M9 3a6 6 0 1 0 .01 0M9 15l8 6q2 1 4-3l-6-9M14 14l2 2M10 19q-3 3-7 1',
 call:'M6 3l4 5-3 3q2 4 6 6l3-3 5 4q-1 5-6 3Q3 17 3 6zM14 7q3 0 3 3m-3-7q7 0 7 7',
 cap:'M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6m4-2v7',
 heart:'M12 21L4 13C-2 6 6 0 12 7c6-7 14-1 8 6Z',
 leaf:'M5 18Q1 5 21 3Q21 22 5 18ZM3 21L15 10',
 apple:'M12 8C4 3 1 12 6 19Q8 22 12 20Q16 22 18 19C23 12 20 3 12 8ZM12 7q0-4 5-5M12 7l-3-4',
 snack:'M4 3l4 1 4-1 4 1 4-1-1 8 1 10-4-1-4 1-4-1-4 1 1-10zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
 sport:'M12 2a10 10 0 1 0 .01 0M5 5l14 14M5 19L19 5M3 10q9 1 11 12m-4-20q2 11 12 12',
 shirt:'M8 3Q12 8 16 3L22 8 19 12 17 10V21H7V10L5 12 2 8Z',
 brush:'M7 3h10q5 2-2 9H9Q2 5 7 3ZM9 12v8q3 3 6 0v-8m-6 3h6',
 sofa:'M5 11V7q0-3 3-3h8q3 0 3 3v4M6 15h12v-3a2 2 0 1 1 4 0v7H2v-7a2 2 0 1 1 4 0zM5 19v2m14-2v2',
 child:'M12 4a8 8 0 1 0 .01 0M10 5q0 4 3 3M9 11v1m6-1v1m-5 3q2 2 4 0M4 10q-4 2 0 4m16-4q4 2 0 4',
 elder:'M3 9h18M6 9q0-7 6-7t6 7M5 9q0 6 3 7m11-7q0 6-3 7M9 12h.1m5.9 0h.1M8 17q4-6 8 0l-4 5z',
 chat:'M11 17H9l-5 3 1-5Q0 11 4 6q5-5 12-1 3 2 3 5M12 15q0-5 5-5 6 0 5 6l-2 2 1 3-4-2q-5 0-5-4',
 plane:'M3 8l7 1 6-6q5-3 5 1l-7 7 2 8-2 2-4-7-4 4-3 1 1-4 4-4-7-2z',
 wine:'M6 3h12l2 8a8 6 0 0 1-16 0zM5 9q4-3 7 0t7 0M12 17v4M7 21h10',
 usb:'M5 3h7v6H5zM4 9h9v6H4zM8 15v2q0 4 5 4t5-4V8q0-2 3-2M8 6h1',
 pet:'M6 4h12v16H6zM6 5Q0 8 3 14l3-1m12-8q6 3 3 9l-3-1M9 10v1m6-1v1m-4 3h2l-1 1m-2 2 2-2 2 2',
 envelope:'M5 3h14v18H5zM5 4q7 7 14 0M9 10l3 3 3-3m-6 4h6m-3 0v3',
 hammer:'M3 10q2-6 7-6h9v7h-3V9H9l-6 2zM10 10v11h4V10',
 ticket:'M2 6h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4zM15 6v2m0 3v2m0 3v2M7 12h4',
 family:'M2 10l10-7 10 7M4 9v12h16V9M9 11a2 2 0 1 0 .01 0m6 0a2 2 0 1 0 .01 0M6 20q2-7 6-2 4-5 6 2',
 box:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 5l9 5',
 repay:'M8 4L3 9l5 5M3 9h12a5 5 0 1 1 0 10h-5',
 bolt:'M14 2L4 14h7l-1 8 10-13h-7z',
 sun:'M3 18h18M6 18a6 6 0 0 1 12 0M12 4v4M4 8l3 2m13-2-3 2M6 21h12',
 takeout:'M5 7h14l-1 14H6zM4 10h16M10 7l-2-5m6 5 3-5M9 15h6',
 park:'M4 3h16v18H4zM10 17V7h3a3 3 0 0 1 0 6h-3',
 fuel:'M3 21h13m-11 0V3h9v18M5 10h9m0 2q3-1 3 3v2q0 4 4 2V8l-4-4M21 9h-3V6',
 clock:'M12 3a9 9 0 1 0 .01 0M12 7v6l4 2',
 shop:'M5 3h14l3 7q-1 5-5 1-5 5-10 0-4 4-5-1zM4 13v8h16v-8m-11 8v-5h6v5'
});
