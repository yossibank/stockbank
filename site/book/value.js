// サイゼリヤの1株の値段。実践編3と4が使う。数字の出どころは実践編3の本文
// 会社の値段。g=2年目からの成長、m=営業利益率、r=見返り、q=11年目からの成長。億円
const SH=.49242247,TAXR=.304,LEASE=.00264,KEEP=616.51,INV=(1348.52+60-676.51)/3014.83;
const dcf=({g,m,r,q})=>{let S=3014.83,p=0;const a=[];for(let t=1;t<=10;t++){const o=S;S=t===1?3337:S*(1+g);const c=(S*(m-LEASE)*(1-TAXR)-(S-o)*INV)/(1+r)**t;a.push(c);p+=c}const z=S*(1+q),l=(z*(m-LEASE)*(1-TAXR)-(z-S)*INV)/(r-q)/(1+r)**10;return{a,p,l,one:(p+l+KEEP)/SH}};
