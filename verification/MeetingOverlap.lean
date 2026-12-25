/- Bounded natal evidence, not a transformation decision. Branch 0 is unknown. -/
namespace MeetingOverlap
def harmony : Fin 4 → List Nat
| 0 => [9,1,5]  -- Sin Ja Jin
| 1 => [12,4,8] -- Hae Myo Mi
| 2 => [3,7,11] -- In O Sul
| 3 => [6,10,2] -- Sa Yu Chuk
def meeting : Fin 4 → List Nat
| 0 => [3,4,5] -- In Myo Jin
| 1 => [6,7,8] -- Sa O Mi
| 2 => [9,10,11] -- Sin Yu Sul
| 3 => [12,1,2] -- Hae Ja Chuk
def containsAll (chart pattern : List Nat) : Bool := pattern.all (fun a => chart.contains a)
def hasGroup (chart : List Nat) (f : Fin 4 → List Nat) : Bool := (List.finRange 4).any (fun n => containsAll chart (f n))
theorem groups_share_at_most_one_sign : ∀ h m : Fin 4, ((harmony h).filter (fun x => (meeting m).contains x)).length ≤ 1 := by decide
theorem four_natal_slots_never_fully_contain_both_groups :
 ∀ a b c d : Fin 13, !(hasGroup [a.val,b.val,c.val,d.val] harmony && hasGroup [a.val,b.val,c.val,d.val] meeting) = true := by native_decide
end MeetingOverlap
def main : IO Unit := do
 for a in List.finRange 13 do
  for b in List.finRange 13 do
   for c in List.finRange 13 do
    for d in List.finRange 13 do
     let chart := [a.val,b.val,c.val,d.val]
     let h := if MeetingOverlap.hasGroup chart MeetingOverlap.harmony then "1" else "0"
     let m := if MeetingOverlap.hasGroup chart MeetingOverlap.meeting then "1" else "0"
     IO.println (h ++ m)
