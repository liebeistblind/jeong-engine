/- Finite reference for the published Korean seasonal roster.
   Slots are carryover, intermediate, and principal, in that order.
   These identities do not assert seasonal strength or an active-stem schedule. -/
namespace JeongHidden
abbrev Branch := Fin 12
abbrev Stem := Fin 10

structure Slots where
  carryover : Option Stem
  intermediate : Option Stem
  principal : Stem

def roster (b : Branch) : Slots :=
  match b.val with
  | 0  => ⟨some 8, none,   9⟩
  | 1  => ⟨some 9, some 7, 5⟩
  | 2  => ⟨some 4, some 2, 0⟩
  | 3  => ⟨some 0, none,   1⟩
  | 4  => ⟨some 1, some 9, 4⟩
  | 5  => ⟨some 4, some 6, 2⟩
  | 6  => ⟨some 2, some 5, 3⟩
  | 7  => ⟨some 3, some 1, 5⟩
  | 8  => ⟨some 4, some 8, 6⟩
  | 9  => ⟨some 6, none,   7⟩
  | 10 => ⟨some 7, some 3, 4⟩
  | _  => ⟨some 4, some 0, 8⟩

def slotList (b : Branch) : List (Option Stem) :=
  let r := roster b
  [r.carryover, r.intermediate, some r.principal]

theorem no_repeated_stem_in_branch :
    ∀ b : Branch, ((slotList b).filterMap id).Nodup := by decide

theorem roster_has_thirty_three_entries :
    ((List.finRange 12).flatMap (fun b => (slotList b).filterMap id)).length = 33 := by decide

theorem only_three_intermediate_holes :
    ∀ b : Branch, ((roster b).intermediate.isNone = true) ↔
      (b.val = 0 ∨ b.val = 3 ∨ b.val = 9) := by decide

inductive Visibility where
  | visible
  | notVisible
  | undetermined
  deriving DecidableEq

def visibleStatus (target : Stem) (positions : List (Option Stem)) : Visibility :=
  if some target ∈ positions then .visible
  else if none ∈ positions then .undetermined
  else .notVisible

theorem known_match_survives_missing_position
    (target : Stem) (positions : List (Option Stem)) (h : some target ∈ positions) :
    visibleStatus target (none :: positions) = .visible := by
  simp [visibleStatus, h]

theorem confirmed_absence_requires_no_missing_position
    (target : Stem) (positions : List (Option Stem)) :
    visibleStatus target positions = .notVisible ↔
      some target ∉ positions ∧ none ∉ positions := by
  by_cases h : some target ∈ positions <;>
    by_cases hMissing : none ∈ positions <;> simp [visibleStatus, h, hMissing]

theorem unresolved_position_without_match_is_undetermined
    (target : Stem) (positions : List (Option Stem))
    (h : some target ∉ positions) (hMissing : none ∈ positions) :
    visibleStatus target positions = .undetermined := by
  simp [visibleStatus, h, hMissing]

def stateCode : Visibility → Nat
  | .visible => 1
  | .notVisible => 0
  | .undetermined => 2

-- Ternary roles at Year, Month, Day, Hour: different, same, or unknown.
def observations (target : Stem) (pattern : Nat) : List (Option Stem) :=
  (List.range 4).map fun i =>
    match (pattern / (3 ^ i)) % 3 with
    | 0 => some ⟨(target.val + 1) % 10, by omega⟩
    | 1 => some target
    | _ => none

def matchMask (target : Stem) (positions : List (Option Stem)) : Nat :=
  ((List.range positions.length).filterMap fun i =>
    if (positions[i]?).join = some target then some (2 ^ i) else none).sum

-- Compare independently from the offset-five stem identity (not the JS label list).
def combines (a b : Stem) : Bool :=
  (a.val + 5) % 10 == b.val

def registeredPair (a b : Branch) : Bool :=
  let listed : List (Nat × Nat) := [(2, 1), (0, 10), (6, 11), (3, 8), (2, 7)]
  listed.any fun (l, r) => (a.val == l && b.val == r) || (a.val == r && b.val == l)

def hiddenMatches (a b : Branch) : List (Nat × Nat × Nat × Nat × Nat) :=
  let left := slotList a
  let right := slotList b
  (List.range 3).flatMap fun i =>
    (List.range 3).filterMap fun j =>
      match left[i]?.join, right[j]?.join with
      | some x, some y =>
        if combines x y then some (i, j, x.val, y.val, x.val % 5) else none
      | _, _ => none

theorem catalogue_pairs_have_slot_evidence :
    ∀ a b : Branch, registeredPair a b = true → (hiddenMatches a b).isEmpty = false := by decide

theorem support_does_not_imply_catalogue_membership :
    (hiddenMatches 10 2).isEmpty = false ∧ registeredPair 10 2 = false := by decide

theorem nonempty_slots_are_symmetric :
    ∀ a b : Branch, (hiddenMatches a b).isEmpty = (hiddenMatches b a).isEmpty := by decide

def printCrossChart : IO Unit := do
  for a in List.finRange 12 do
    for b in List.finRange 12 do
      IO.println s!"pair,{a.val},{b.val},{registeredPair a b}"
      for (i, j, x, y, phase) in hiddenMatches a b do
        IO.println s!"slot,{a.val},{b.val},{i},{j},{x},{y},{phase}"


end JeongHidden

def main (args : List String) : IO Unit := do
  if args == ["--cross-chart-pairs"] then
    JeongHidden.printCrossChart
    return
  for branch in List.finRange 12 do
    for slotId in List.range 3 do
      let slot := (JeongHidden.slotList branch)[slotId]?.join
      let stemId := slot.map (fun s => toString s.val) |>.getD "-"
      IO.println s!"slot,{branch.val},{slotId},{stemId}"
      if let some stem := slot then
        for pattern in List.range 81 do
          let positions := JeongHidden.observations stem pattern
          let status := JeongHidden.stateCode (JeongHidden.visibleStatus stem positions)
          let mask := JeongHidden.matchMask stem positions
          IO.println s!"case,{branch.val},{slotId},{pattern},{status},{mask}"
