import Std
namespace RecordedMinuteTimingTransitions
inductive State where
 | supported | excluded | unresolved
 deriving DecidableEq
def count (xs : List (State × State)) (before after : State) : Nat :=
 (xs.filter (fun x => x = (before,after))).length
def roster : List State := [.supported,.excluded,.unresolved]
theorem one_pair_count (a b : State) :
 count [(a,b)] .supported .supported + count [(a,b)] .supported .excluded + count [(a,b)] .supported .unresolved +
 count [(a,b)] .excluded .supported + count [(a,b)] .excluded .excluded + count [(a,b)] .excluded .unresolved +
 count [(a,b)] .unresolved .supported + count [(a,b)] .unresolved .excluded + count [(a,b)] .unresolved .unresolved = 1 := by
 cases a <;> cases b <;> decide
theorem separate_endpoints_not_same_instant :
 count [(.supported,.excluded),(.excluded,.supported)] .supported .supported = 0 := by decide
theorem unknown_not_exclusion :
 count [(.unresolved,.supported)] .excluded .supported = 0 := by decide
theorem transpose_preserves_one_pair (a b c d : State) :
 count [(a,b)] c d = count [(b,a)] d c := by cases a <;> cases b <;> cases c <;> cases d <;> decide
def before (a b c : State) := [a,b,b,c,c,c]
def after (a b c : State) := [a,a,b,c,c,c]
theorem common_refinement_full_length (a b c d e f : State) :
 ((before a b c).zip (after d e f)).length = 6 := by rfl
end RecordedMinuteTimingTransitions
open RecordedMinuteTimingTransitions in
def main : IO Unit := do
 let val := fun n : Nat => if n = 0 then State.supported else if n = 1 then State.excluded else State.unresolved
 for a in [:3] do
  for b in [:3] do
   for c in [:3] do
    for d in [:3] do
     for e in [:3] do
      for f in [:3] do
       let cells := (before (val a) (val b) (val c)).zip (after (val d) (val e) (val f))
       let counts := roster.flatMap (fun x => roster.map (fun y => count cells x y))
       IO.println (String.intercalate " " (([a,b,c,d,e,f] ++ counts).map toString))
