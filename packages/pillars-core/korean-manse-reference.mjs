export const KOREAN_MANSE_REFERENCE_LONGITUDE='127.5';
export const koreanManseReferenceCopy=Object.freeze({
  "en": {
    "choice": "Use the Korean Manse calendar reference (127.5°E)",
    "help": "Normally 30 minutes behind Korea’s recorded clock. Historical clock changes are respected. A custom birth longitude below takes precedence."
  },
  "ko": {
    "choice": "한국 만세력 공통 기준 사용 (동경 127.5°)",
    "help": "일반 한국 표준시에서는 30분을 뺍니다. 출생 당시 시간제도를 반영하며, 아래에 출생 경도를 직접 입력하면 그 값을 우선합니다."
  },
  "ja": {
    "choice": "韓国の万歳暦の共通基準を使う（東経127.5°）",
    "help": "通常の韓国標準時では30分を引きます。出生当時の時刻制度を反映し、下で出生地の経度を入力した場合はその値を優先します。"
  }
});
export const namingKoreanManseCopy=Object.freeze({
 en:{help:'Uses the recorded historical offset. With today’s Korean standard time, the birth-day and hour reference is 30 minutes earlier.',trace:'Korean Manse birth reference',unknown:'No birth time is selected.'},
 ko:{help:'출생 당시의 시간대를 반영합니다. 현재 한국 표준시 기준으로는 일주·시주 계산 기준을 30분 앞당깁니다.',trace:'한국 만세력 계산 기준시각',unknown:'출생 시각을 선택하지 않았습니다.'},
 ja:{help:'出生当時の時差を反映します。現在の韓国標準時では、日柱・時柱の基準時刻が30分早まります。',trace:'韓国の万歳暦の基準時刻',unknown:'出生時刻は指定されていません。'},
});
export function effectiveBirthLongitude(zone,entered,preset){
 return typeof entered==='string'&&entered.trim()?entered:
  zone==='Asia/Seoul'&&preset===true?KOREAN_MANSE_REFERENCE_LONGITUDE:entered;
}
