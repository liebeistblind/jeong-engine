import Std
namespace RecordedMinutePairCoverage
inductive State where
 | support | exclude | unresolved
 deriving DecidableEq
def amount (s target : State) (d : Nat) := if s = target then d else 0
def total (xs : List (State × Nat)) (target : State) : Nat :=
 (xs.map (fun x => amount x.1 target x.2)).sum
theorem one_duration (s : State) (d : Nat) :
 amount s .support d + amount s .exclude d + amount s .unresolved d = d := by
 cases s <;> simp [amount]
theorem every_fixed_projection_partitions (xs : List (State × Nat)) :
 total xs .support + total xs .exclude + total xs .unresolved =
 (xs.map Prod.snd).sum := by
 induction xs with
 | nil => simp [total]
 | cons x rest ih =>
   have h := one_duration x.1 x.2
   simp [total] at ih ⊢
   omega
def pairState (m : Bool → Bool → State) (a b : Bool) := m a b
def transpose (m : Bool → Bool → State) := fun a b => m b a
theorem transpose_keeps_exact_pair (m : Bool → Bool → State) (a b : Bool) :
 pairState (transpose m) b a = pairState m a b := by rfl
theorem separate_not_joint : ∃ p q : Bool → Bool → Bool,
 (∃ a b, p a b = true) ∧ (∃ a b, q a b = true) ∧
 (∀ a b, !(p a b && q a b) = true) := by
 refine ⟨fun a _ => a, fun a _ => !a, ?_, ?_, ?_⟩
 · exact ⟨true, true, rfl⟩
 · exact ⟨false, true, rfl⟩
 · intro a b;cases a <;> rfl
theorem unresolved_never_excluded (d : Nat) : amount .unresolved .exclude d = 0 := by simp [amount]
end RecordedMinutePairCoverage

open RecordedMinutePairCoverage in
def main : IO Unit := do
 let val := fun n : Nat => if n = 0 then State.support else if n = 1 then State.exclude else State.unresolved
 for a in [:3] do
  for b in [:3] do
   for c in [:3] do
    for d in [:3] do
     let rowA0 := [(a,1),(c,2),(a,3)]
     let rowA1 := [(b,1),(d,2),(b,3)]
     let rowB0 := [(b,4),(a,2)]
     let rowB1 := [(d,4),(c,2)]
     let rows := [rowA0,rowA1,rowB0,rowB1]
     let values := rows.flatMap (fun xs =>
      let totals := [State.support,State.exclude,State.unresolved].map (fun target => total (xs.map (fun (v,z) => (val v,z))) target)
      let longest := [0,1,2].map (fun t =>
       let r := xs.foldl (fun acc (v,z) => if v = t then (acc.1+z,max acc.2 (acc.1+z)) else (0,acc.2)) (0,0)
       r.2)
      totals ++ longest)
     IO.println (String.intercalate " " (([a,b,c,d] ++ values).map toString))
