// Words that must never appear in OUR visible text (registry literals are exempt and marked data-literal).
export const FORBIDDEN = [
  /分數|得分|積分|點數|星星|星等|徽章|成就|排行|排名|計時|倒數|連續|關卡|等級|級別|階段|層級|通關|過關|獎勵|勝利|失敗|答對|答錯|正確答案|錯誤|測驗|考試/,
  /禪|涅槃|證果|證得|修行|開悟|悟道|解脫|漏盡|佛陀|世尊|瞿曇/,
  /盲|瞎|摸象|象與盲|眾盲/,
  /[0-9０-９]/,
  /score|level|points?|badge|stars?|quiz|rank|timer/i
];
