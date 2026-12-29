import Std
namespace RecordedMinuteProfileCoverage
inductive State where
 | support | exclude | unresolved
 deriving DecidableEq
def count (s a : State) (d : Nat) := if s = a then d else 0
theorem one_duration (s : State) (d : Nat) :
 count s .support d + count s .exclude d + count s .unresolved d = d := by
 cases s <;> simp [count]
theorem four_segment_coverage (s₁ s₂ s₃ s₄ : State) (a b c d : Nat) :
 (count s₁ .support a + count s₂ .support b + count s₃ .support c + count s₄ .support d) +
 (count s₁ .exclude a + count s₂ .exclude b + count s₃ .exclude c + count s₄ .exclude d) +
 (count s₁ .unresolved a + count s₂ .unresolved b + count s₃ .unresolved c + count s₄ .unresolved d) = a+b+c+d := by
 have h₁ := one_duration s₁ a
 have h₂ := one_duration s₂ b
 have h₃ := one_duration s₃ c
 have h₄ := one_duration s₄ d
 omega
theorem separated_support (a gap b : Nat) (_h : 0 < gap) :
 max a b ≤ a+b := by omega
theorem excluded_is_not_unresolved (d : Nat) :
 count .unresolved .exclude d = 0 := by simp [count]
theorem not_full_when_other_duration (a b : Nat) (h : 0 < b) : a < a+b := by omega
end RecordedMinuteProfileCoverage

open RecordedMinuteProfileCoverage in
def main : IO Unit := do
 let val := fun n : Nat => if n = 0 then State.support else if n = 1 then State.exclude else State.unresolved
 let ds := [1,2,3,2]
 for a in [:3] do
  for b in [:3] do
   for c in [:3] do
    for d in [:3] do
     let ss := [a,b,c,d]
     let xs := ss.zip ds
     let totals := [State.support,State.exclude,State.unresolved].map (fun s => (xs.map (fun (v,z) => count (val v) s z)).sum)
     let longest := [0,1,2].map (fun s =>
      let state := xs.foldl (fun acc (v,z) => if v = s then (acc.1+z, max acc.2 (acc.1+z)) else (0,acc.2)) (0,0)
      state.2)
     IO.println s!"{a} {b} {c} {d} {totals[0]!} {totals[1]!} {totals[2]!} {longest[0]!} {longest[1]!} {longest[2]!}"
