import Std
namespace RecordedMinutePartition
def inside (a b x : Int) : Prop := a ≤ x ∧ x < b
theorem partition_complete (start first second third finish x : Int)
    (h₁ : start ≤ first) (h₂ : first ≤ second) (h₃ : second ≤ third) (h₄ : third ≤ finish) :
    inside start finish x ↔ inside start first x ∨ inside first second x ∨ inside second third x ∨ inside third finish x := by
  unfold inside; omega
theorem partition_duration (start first second third finish : Int)
    (h₁ : start ≤ first) (h₂ : first ≤ second) (h₃ : second ≤ third) (h₄ : third ≤ finish) :
    0 ≤ first-start ∧ 0 ≤ second-first ∧ 0 ≤ third-second ∧ 0 ≤ finish-third ∧
    (first-start)+(second-first)+(third-second)+(finish-third)=finish-start := by omega
theorem disjoint_ordered (a b c d x : Int) (h : b ≤ c) :
    ¬ (inside a b x ∧ inside c d x) := by unfold inside; omega
theorem coincident_boundary_empty (a x : Int) : ¬ inside a a x := by unfold inside; omega
-- Once two consecutive physical witnesses belong to adjacent half-open
-- segments, their common endpoint belongs to exactly the second one.
theorem belongs_to_new_segment (a b c : Int) (h₂ : b < c) :
    ¬ inside a b b ∧ inside b c b := by unfold inside; omega
end RecordedMinutePartition

def main : IO Unit := do
 for a in [:9] do
  for b in [:9] do
   for c in [:9] do
    let cuts := ([a,b,c].filter (fun z => 0 < z && z < 8)).eraseDups
    for t in [:8] do
     IO.println s!"{a} {b} {c} {t} {(cuts.filter (fun z => z ≤ t)).length}"
