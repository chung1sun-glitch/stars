// Theme packs: what the gift map looks like each month. To add a season's art,
// drop the image files in and change bg/bgTall here; nothing else needs to change.
// {m} in title becomes the month number. hints: shown one by one as stars fill up
// (parents can override them in 설정).
const THEMES=[
  {months:[12],  name:'크리스마스', title:'{m}월 크리스마스 선물', video:'tree.mp4',
   hints:['상자 안에서 바스락 소리가 나!','모모가 반짝이 리본을 묶었대','거의 다 왔어! 뭐가 들었을까?']},
  {months:[1,2], name:'캠핑',      title:'{m}월의 캠핑 별자리',
   hints:['상자에서 솔솔 좋은 냄새가 나!','모닥불처럼 따뜻한 선물일까?','텐트 안에 숨겨 놨대!']},
  {months:[3,4,5],  name:'봄',     title:'{m}월의 꽃밭 별자리',
   hints:['상자에 꽃잎이 붙어 있어!','나비가 상자 위에 앉았다 갔어','곧 활짝 열릴 거야!']},
  {months:[6,7,8],  name:'여름',   title:'{m}월의 바다 별자리',
   hints:['상자에서 파도 소리가 나!','시원한 선물일까?','조개가 비밀을 알고 있대!']},
  {months:[9,10,11],name:'가을',   title:'{m}월의 낙엽 별자리',
   hints:['상자 위에 낙엽이 떨어졌어!','바스락바스락, 뭘까?','다람쥐가 거의 다 왔대!']}
].map(t=>Object.assign({bg:'meadow.jpg',bgTall:'meadow-tall.jpg',video:''},t));
const themeFor=m=>THEMES.find(t=>t.months.includes(m))||THEMES[0];
console.assert(THEMES.length&&[1,2,3,4,5,6,7,8,9,10,11,12].every(m=>THEMES.some(t=>t.months.includes(m))),'every month needs a theme');
