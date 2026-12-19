// These questions translate an available rule into an appropriate time scale.
const questions=Object.freeze({
 daeun:Object.freeze({
  'shared-capacity':'Which skills do you want to build alongside your peers, without taking on their responsibilities?',
  output:'What could you build or teach consistently enough to become a body of work?',
  allocation:'Which long-term commitment is worth protecting time for, even when shorter demands compete?',
  constraints:'Which recurring obligation would be easier to sustain with a clearer boundary?',
  support:'What kind of support would help you become more independent over time?',
 }),
 seun:Object.freeze({
  'shared-capacity':'Which responsibility would benefit from a clear division of work this year?',
  output:'Which project could turn what you already know into something others can use this year?',
  allocation:'What would you make room for this year, and what would you deliberately postpone?',
  constraints:'Which expectation needs to be clarified before it shapes the rest of the year?',
  support:'What skill, tool or relationship would be useful to invest in this year?',
 }),
 wolun:Object.freeze({
  'shared-capacity':'Which task could you share this month, and which decision should still have one owner?',
  output:'What is one useful piece of work you could finish and share this month?',
  allocation:'Which commitment can you pause this month to protect time for the one that matters?',
  constraints:'Which deadline or rule could you renegotiate before it becomes a bottleneck?',
  support:'What could you prepare or ask for this month to make a difficult task easier?',
 }),
 ilun:Object.freeze({
  'shared-capacity':'What is one handoff you could make clearer in your next conversation?',
  output:'What is one idea you could put into words or try on a small scale today?',
  allocation:'Which one task deserves this block of time, and what can wait?',
  constraints:'What expectation should you check before saying yes to the next request?',
  support:'What one piece of help or information would make the next step easier?',
 }),
});
const native={
 ko:{
  daeun:{'shared-capacity':'동료의 몫까지 떠맡지 않으면서 함께 기를 수 있는 역량은 무엇인가요?',output:'꾸준히 만들거나 가르치면 쌓일 만한 작업은 무엇인가요?',allocation:'다른 요구가 겹쳐도 시간을 내어 지키고 싶은 장기 약속은 무엇인가요?',constraints:'범위를 분명히 하면 더 오래 감당할 수 있는 의무는 무엇인가요?',support:'장기적으로 자립하는 데 어떤 도움이 필요할까요?'},
  seun:{'shared-capacity':'올해 역할을 분명히 나누면 수월해질 책임은 무엇인가요?',output:'이미 아는 것을 다른 사람이 활용할 수 있게 만드는 일은 무엇인가요?',allocation:'올해 무엇을 위한 시간을 확보하고, 무엇을 일부러 미룰까요?',constraints:'올해의 방향을 좌우하기 전에 분명히 확인해야 할 기대는 무엇인가요?',support:'올해 시간과 노력을 들일 만한 기술, 도구, 관계는 무엇인가요?'},
  wolun:{'shared-capacity':'이번 달 함께 할 일은 무엇이고, 누구 한 사람이 책임져야 할 결정은 무엇인가요?',output:'이번 달에 끝내서 다른 사람과 나눌 만한 일은 무엇인가요?',allocation:'가장 중요한 일에 시간을 내기 위해 이번 달에 잠시 멈출 수 있는 약속은 무엇인가요?',constraints:'일이 막히기 전에 어떤 기한이나 규칙을 다시 조율할 수 있을까요?',support:'이번 달 어려운 일을 수월하게 하려면 무엇을 준비하거나 요청할 수 있을까요?'},
  ilun:{'shared-capacity':'다음 대화에서 업무나 책임을 넘길 때 무엇을 더 분명히 말할 수 있을까요?',output:'오늘 말로 표현하거나 작게 시험해 볼 생각은 무엇인가요?',allocation:'지금 이 시간에 집중할 일 하나는 무엇이고, 무엇을 미뤄도 될까요?',constraints:'다음 부탁을 받아들이기 전에 어떤 기대를 확인해야 할까요?',support:'다음 일을 쉽게 해 줄 도움이나 정보 한 가지는 무엇인가요?'},
 },
 ja:{
  daeun:{'shared-capacity':'仲間の責任まで引き受けずに、一緒に伸ばせる力は何でしょうか。',output:'何を継続してつくり、または教えれば、まとまった成果になるでしょうか。',allocation:'目先の用事が重なっても、時間を確保したい長期的な約束は何でしょうか。',constraints:'範囲を明確にすれば続けやすくなる役割は何でしょうか。',support:'長い目で見て自立につながる支援は何でしょうか。'},
  seun:{'shared-capacity':'今年、役割を分けると進めやすくなる仕事は何でしょうか。',output:'知っていることを、今年ほかの人も使える形にするには、どの企画がよいでしょうか。',allocation:'今年何のために時間を空け、何を意識して後に回しますか。',constraints:'今年の方針を決める前に、どのような期待を確認するとよいでしょうか。',support:'今年、時間をかける価値のある技能、道具、人とのつながりは何でしょうか。'},
  wolun:{'shared-capacity':'今月分担できる仕事は何で、誰か一人が責任を持つべき決定は何でしょうか。',output:'今月仕上げて誰かと共有できるものは何でしょうか。',allocation:'最も大切なことに時間を取るため、今月休止できる約束は何でしょうか。',constraints:'作業が滞る前に、どの締め切りや規則を調整できるでしょうか。',support:'今月の難しい仕事を進めやすくするため、何を準備し、何を頼めるでしょうか。'},
  ilun:{'shared-capacity':'次の会話で、何の引き継ぎをより明確にできるでしょうか。',output:'今日言葉にしたり、小さく試したりできるアイデアは何でしょうか。',allocation:'今は何に時間を使い、何を後回しにできるでしょうか。',constraints:'次の依頼を引き受ける前に、何を期待されているか確認するとよいでしょうか。',support:'次に進みやすくなる助けや情報を、一つ挙げると何でしょうか。'},
 },
};
export function timingReadingQuestion(level,theme,locale='en'){
 const words=Object.hasOwn(native,locale)?native[locale]:questions;
 const row=Object.hasOwn(words,level)?words[level]:null;
 return row&&Object.hasOwn(row,theme)?row[theme]:null;
}
