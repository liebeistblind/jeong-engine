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
export function timingReadingQuestion(level,theme){
 const row=Object.hasOwn(questions,level)?questions[level]:null;
 return row&&Object.hasOwn(row,theme)?row[theme]:null;
}
