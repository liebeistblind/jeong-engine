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
export function effectiveBirthLongitude(zone,entered,preset){
 return typeof entered==='string'&&entered.trim()?entered:
  zone==='Asia/Seoul'&&preset===true?KOREAN_MANSE_REFERENCE_LONGITUDE:entered;
}
