export const calendarTermLabel=new Map([
 ['Minor Cold',['소한','小寒']],['Major Cold',['대한','大寒']],['Start of Spring',['입춘','立春']],['Rain Water',['우수','雨水']],
 ['Awakening of Insects',['경칩','啓蟄']],['Spring Equinox',['춘분','春分']],['Clear and Bright',['청명','清明']],['Grain Rain',['곡우','穀雨']],
 ['Start of Summer',['입하','立夏']],['Lesser Fullness',['소만','小満']],['Grain in Ear',['망종','芒種']],['Summer Solstice',['하지','夏至']],
 ['Minor Heat',['소서','小暑']],['Major Heat',['대서','大暑']],['Start of Autumn',['입추','立秋']],['End of Heat',['처서','処暑']],
 ['White Dew',['백로','白露']],['Autumn Equinox',['추분','秋分']],['Cold Dew',['한로','寒露']],['Frost Descent',['상강','霜降']],
 ['Start of Winter',['입동','立冬']],['Minor Snow',['소설','小雪']],['Major Snow',['대설','大雪']],['Winter Solstice',['동지','冬至']],
]);
export function solarTermDisplayName(name,language){
 const i=language==='ko'?0:language==='ja'?1:-1;
 return calendarTermLabel.get(name)?.[i]??name;
}
