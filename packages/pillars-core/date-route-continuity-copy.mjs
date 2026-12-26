// View-only interpretation of a checked occupied-necessity certificate.
// Preserve the underlying null route flag; known natal completion and a
// witnessed absent interval are not uncertainty. No changed calendar result.
const levels=['daeun','seun','wolun','ilun'],buckets=['globallyRequiredMs','checkedScopeRequiredMs','alternativeMs','checkedNotUsedMs','unavailableMs','natalCompleteMs','unresolvedMs','groupAbsentMs'];
export const dateRouteContinuityCopy={
 en:{continuous:'One identical checked branch route remains throughout.',changed:'The group is complete throughout, but no single checked route remains unchanged.',natal:'The group is already complete in the natal chart; no timing route is needed.',absent:'The group is not complete during this booking.',partialAbsent:'At least one checked interval lacks the complete group, so it is not complete throughout the booking.',partial:'An identical completing route for the whole booking is not established.'},
 ko:{continuous:'일정 전체에서 동일한 운의 성립 경로가 유지됩니다.',changed:'합국은 일정 내내 성립하지만, 끝까지 동일한 운의 성립 경로는 없습니다.',natal:'원국에서 이미 성립해 별도의 운이 필요하지 않습니다.',absent:'이 일정에서는 합국이 성립하지 않습니다.',partialAbsent:'확인된 일부 시간에 합국이 성립하지 않아 일정 전체에 걸쳐 성립하지는 않습니다.',partial:'일정 전체에서 동일한 성립 경로가 유지되는지는 확정하지 못했습니다.'},
 ja:{continuous:'予定全体で同一の成立経路が維持されます。',changed:'全時間帯で成立しますが、終始同一の成立経路はありません。',natal:'命式ですでに成立しているため、運による補完は不要です。',absent:'この予定の時間帯では成立しません。',partialAbsent:'成立しないことが確認された時間帯があり、予定全体では成立しません。',partial:'予定全体を通して同一の成立経路が維持されるかは未確定です。'}
};
export function dateRouteContinuityPresentation(g){
 const rows=levels.map(l=>g?.levelDurations?.[l]);
 if(rows.some(r=>!r||buckets.some(k=>!Number.isSafeInteger(r[k])||r[k]<0)))return 'partial';
 const total=rows[0]?buckets.reduce((n,k)=>n+rows[0][k],0):0;
 if(!Number.isSafeInteger(total)||total<=0||rows.some(r=>buckets.reduce((n,k)=>n+r[k],0)!==total)||['natalCompleteMs','groupAbsentMs','unresolvedMs'].some(k=>rows.some(r=>r[k]!==rows[0][k])))return 'partial';
 const {natalCompleteMs:natal,groupAbsentMs:absent,unresolvedMs:unresolved}=rows[0];
 if(g.unchangedCheckedRouteThroughout===true||g.unchangedCheckedRouteThroughout===false){
  return natal===0&&absent===0&&unresolved===0?(g.unchangedCheckedRouteThroughout?'continuous':'changed'):'partial';
 }
 if(g.unchangedCheckedRouteThroughout!==null)return 'partial';
 if(natal===total)return 'natal';
 if(absent===total)return 'absent';
 if(absent>0)return 'partialAbsent';
 return 'partial';
}

// Named-role durations distinguish known absence from genuinely unchecked time.
export const dateNamedRoleContinuityCopy={
 en:{allCommon:'At least one exact path is present throughout.',allChanged:'A path is present throughout, but no one exact path remains.',absent:'No path was found at any checked time in this booking.',unconfirmed:'The path cannot be established during this booking.',partialObserved:'A path was found in part of the booking; at least one checked interval had none.',partialUnconfirmed:'A path was found in part of the booking; the remaining time is unconfirmed.',mixedAbsence:'No path was found in the checked intervals; the remaining time is unconfirmed.'},
 ko:{allCommon:'일정 전체에 걸쳐 유지되는 동일 경로가 있습니다.',allChanged:'일정 내내 경로가 확인되지만, 끝까지 유지되는 동일 경로는 없습니다.',absent:'이 일정에서 해당 경로가 확인된 시간은 없습니다.',unconfirmed:'이 일정의 경로를 확정할 수 없습니다.',partialObserved:'일부 시간에는 경로가 확인되지만, 확인된 다른 시간에는 해당 경로가 없습니다.',partialUnconfirmed:'일부 시간에는 경로가 확인되며, 나머지 시간은 미확정입니다.',mixedAbsence:'확인된 시간에는 경로가 없으며, 나머지 시간은 미확정입니다.'},
 ja:{allCommon:'予定全体で同一の経路が維持されます。',allChanged:'全時間帯で経路が確認できますが、終始同一の経路はありません。',absent:'この予定では確認した全時間帯に該当する経路がありません。',unconfirmed:'この予定中の経路は確定できません。',partialObserved:'一部の時間帯では経路が確認できますが、該当しないことが確認された時間帯もあります。',partialUnconfirmed:'一部の時間帯では経路が確認でき、残りの時間帯は未確定です。',mixedAbsence:'確認した時間帯に該当する経路はなく、残りの時間帯は未確定です。'}
};
export function dateNamedRolePresentation(m){
 const d=m?.durations,keys=['observed','checked-absent','withheld'];
 if(!d||keys.some(k=>!Number.isSafeInteger(d[k])||d[k]<0))return 'unconfirmed';
 const total=keys.reduce((n,k)=>n+d[k],0);
 if(!Number.isSafeInteger(total)||!total||m.observedThroughout!==(d.observed===total))return 'unconfirmed';
 if(m.observedThroughout)return Array.isArray(m.commonExactPathThroughout)?m.commonExactPathThroughout.length?'allCommon':'allChanged':'unconfirmed';
 if(d['checked-absent']===total)return 'absent';
 if(d.withheld===total)return 'unconfirmed';
 if(d.observed>0)return d['checked-absent']>0?'partialObserved':'partialUnconfirmed';
 return 'mixedAbsence';
}
