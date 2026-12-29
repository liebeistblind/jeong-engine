import Std
namespace RecordedMinuteNamingHypotheses
inductive Axis where
 | support | oppose | neutral | absent | nondirectional | withheld
 deriving DecidableEq
inductive State where
 | supported | excluded | unresolved
 deriving DecidableEq
def negative (a : Axis) : Bool := a == .oppose || a == .neutral || a == .absent
def one (xs : List Axis) : State :=
 if xs.any negative then .excluded else if xs.all (· == .support) then .supported else .unresolved
def across (xs : List State) : State :=
 if xs.isEmpty then .unresolved else if xs.all (· == .supported) then .supported else if xs.all (· == .excluded) then .excluded else .unresolved
def joint (xs : List (List Axis)) : State := across (xs.map one)
theorem empty_unresolved : joint [] = .unresolved := by rfl
theorem all_support : joint [[.support,.support],[.support,.support]] = .supported := by decide
theorem opposite_polarities_cannot_be_combined :
 joint [[.support,.oppose],[.oppose,.support]] = .excluded := by decide
theorem uncertain_polarity_cannot_force_support :
 joint [[.support,.support],[.support,.withheld]] = .unresolved := by decide
theorem one_checked_negative_excludes_hypothesis (xs : List Axis) :
 one (.oppose :: xs) = .excluded := by simp [one,negative]
theorem mixed_candidates_unresolved :
 across [.supported,.excluded] = .unresolved := by decide
end RecordedMinuteNamingHypotheses
open RecordedMinuteNamingHypotheses in
def main : IO Unit := do
 let val := fun n : Nat => match n with
  | 0 => Axis.support | 1 => Axis.oppose | 2 => Axis.neutral | 3 => Axis.absent | 4 => Axis.nondirectional | _ => Axis.withheld
 for a in [:6] do
  for b in [:6] do
   for c in [:6] do
    for d in [:6] do
     let s := match joint [[val a,val b],[val c,val d]] with
      | .supported => 0 | .excluded => 1 | .unresolved => 2
     IO.println s!"{a} {b} {c} {d} {s}"
