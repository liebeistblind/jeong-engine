-- Each pattern denotes one or more feasible whole birth charts sharing a
-- checked route signature. Empty route list means not established; the
-- empty route itself means the group is already natal.
def covered (routes : List Nat) : Bool := !routes.isEmpty
def coverageAll (patterns : List (List Nat)) : Bool :=
  !patterns.isEmpty && patterns.all covered
def coverageSome (patterns : List (List Nat)) : Bool := patterns.any covered
def requiredOnCovered (patterns : List (List Nat)) (k : Nat) : Bool :=
  coverageSome patterns && (patterns.flatten).all (fun m => m.testBit k)
def universallyRequired (patterns : List (List Nat)) (k : Nat) : Bool :=
  coverageAll patterns && requiredOnCovered patterns k

theorem noCoverageNoRequirement (patterns : List (List Nat)) (k : Nat)
    (h : coverageSome patterns = false) :
    requiredOnCovered patterns k = false := by
  simp [requiredOnCovered,h]

theorem notAllNoUniversal (patterns : List (List Nat)) (k : Nat)
    (h : coverageAll patterns = false) :
    universallyRequired patterns k = false := by
  simp [universallyRequired,h]

theorem universalHasWitnessForEach (patterns : List (List Nat)) (k : Nat)
    (h : universallyRequired patterns k = true) :
      ∀ p ∈ patterns, p ≠ [] := by
  intro p hp
  have all : coverageAll patterns = true := (Bool.and_eq_true_iff.mp h).1
  have nonempty := (Bool.and_eq_true_iff.mp all).2
  have cp := List.all_eq_true.mp nonempty p hp
  intro he
  subst p
  simp [covered] at cp

theorem natalRoutePrecludesRequirement (patterns : List (List Nat)) (k : Nat)
    (h : 0 ∈ patterns.flatten) :
    requiredOnCovered patterns k = false := by
  cases c : requiredOnCovered patterns k with
  | false => rfl
  | true =>
    have all := (Bool.and_eq_true_iff.mp c).2
    have bit := List.all_eq_true.mp all 0 h
    simp at bit

theorem alternativePatternsNoUniversal :
    coverageAll [[1],[2]] = true ∧
    universallyRequired [[1],[2]] 0 = false ∧ universallyRequired [[1],[2]] 1 = false := by decide

def routes (n : Nat) : List Nat := (List.range 4).filter fun k => n.testBit k
def main : IO Unit := do
  for a in [:16] do
    for b in [:16] do
      let ps := [routes a,routes b]
      IO.println s!"{a} {b} {coverageSome ps} {coverageAll ps} {requiredOnCovered ps 0} {requiredOnCovered ps 1} {universallyRequired ps 0} {universallyRequired ps 1}"
