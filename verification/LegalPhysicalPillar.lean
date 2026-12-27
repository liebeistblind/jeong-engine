/- The 60 legal sexagenary pairs constitute exactly the equal-parity
   stem/branch domain. A fixed-pair marker must not admit illegal pairs. -/
import Std
namespace LegalPhysicalPillar
abbrev Pair := Nat × Nat
def legal (p : Pair) : Bool := p.1 < 10 && p.2 < 12 && p.1 % 2 == p.2 % 2
def cycle := (List.range 60).map (fun i => (i%10,i%12))
def allPairs := (List.range 10).flatMap (fun s => (List.range 12).map (fun b => (s,b)))
theorem full_cycle_equal_parity :
 (allPairs.all (fun p => cycle.contains p == legal p)) = true := by native_decide
theorem domain_counts :
 allPairs.length = 120 ∧ (allPairs.filter legal).length = 60 ∧ cycle.eraseDups.length = 60 := by native_decide
def recordedHyosin : List Pair := [(0,11),(1,0),(2,2),(3,3),(4,5),(5,6),(6,4),(6,10),(7,7),(7,1),(8,8),(9,9)]
def reachable := recordedHyosin.filter legal
theorem reachable_legacy_count : reachable.length=8 ∧ (recordedHyosin.filter (fun p => !legal p)).length=4 := by native_decide
def checked (roster : List Pair) (p : Pair) := legal p && roster.contains p
theorem impossible_never_matches (r : List Pair) (p : Pair) (h : legal p = false) : checked r p = false := by simp [checked,h]
theorem legal_profile_unchanged :
 (allPairs.all (fun p => checked reachable p == checked recordedHyosin p)) = true := by native_decide
end LegalPhysicalPillar
def main : IO Unit := do
  for p in LegalPhysicalPillar.allPairs do
    IO.println s!"{p.1},{p.2},{if LegalPhysicalPillar.legal p then 1 else 0},{if LegalPhysicalPillar.checked LegalPhysicalPillar.reachable p then 1 else 0}"
