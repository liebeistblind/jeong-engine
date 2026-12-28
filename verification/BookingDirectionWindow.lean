import Std
namespace BookingDirectionWindow
inductive State where
 | supported
 | excluded
 | unresolved
 deriving DecidableEq, BEq, Repr
open State

def both : State → State → State
 | excluded, _ => excluded
 | _, excluded => excluded
 | supported, supported => supported
 | _, _ => unresolved

def confirmed : State → Bool
 | supported => true
 | _ => false
def possible : State → Bool
 | excluded => false
 | _ => true

theorem joint_supported_iff (a b : State) :
 both a b = supported ↔ a = supported ∧ b = supported := by cases a <;> cases b <;> decide

theorem joint_possible_iff (a b : State) :
 possible (both a b) = (possible a && possible b) := by cases a <;> cases b <;> decide

theorem confirmed_implies_possible (a : State) :
 confirmed a = true → possible a = true := by cases a <;> decide

def total (pick : State → Bool) : List (Nat × State) → Nat
 | [] => 0
 | (n,s)::xs => (if pick s then n else 0) + total pick xs

theorem confirmed_duration_le_possible (xs : List (Nat × State)) :
 total confirmed xs ≤ total possible xs := by
 induction xs with
 | nil => decide
 | cons x xs ih =>
   rcases x with ⟨n,s⟩
   cases s <;> simp [total,confirmed,possible] <;> omega

def scan (pick : State → Bool) (xs : List (Nat × State)) : Nat :=
 (xs.foldl (fun (acc : Nat × Nat) (x : Nat × State) =>
   let run := if pick x.2 then acc.1 + x.1 else 0
   (run,max acc.2 run)) (0,0)).2

-- Different physical paths cannot be spliced to certify one continuous
-- match. The two is a relaxed pointwise union, not one admissible path.
def pathA : List (Nat × State) := [(1,supported),(1,excluded)]
def pathB : List (Nat × State) := [(1,excluded),(1,supported)]
theorem fixed_path_not_pointwise_union :
 scan confirmed pathA = 1 ∧ scan confirmed pathB = 1 ∧
 scan confirmed [(1,supported),(1,supported)] = 2 := by decide

-- Independent profile extrema may be reported, not added as durations.
theorem separate_profiles_not_one_duration :
 total confirmed [(2,supported)] = 2 ∧
 total confirmed [(2,supported)] = 2 ∧
 max (total confirmed [(2,supported)]) (total confirmed [(2,supported)]) = 2 := by decide

def state (n : Nat) : State :=
 match n % 3 with
 | 0 => supported
 | 1 => excluded
 | _ => unresolved

def pairPath (a b : Nat) : List (Nat × State) :=
 (List.range 4).map (fun i => (2^i,both (state (a/(3^i))) (state (b/(3^i)))))

def main : IO Unit := do
 for a in [:81] do
  for b in [:81] do
   let xs := pairPath a b
   IO.println s!"{a} {b} {total confirmed xs} {total possible xs} {scan confirmed xs} {scan possible xs}"
end BookingDirectionWindow
def main : IO Unit := BookingDirectionWindow.main
