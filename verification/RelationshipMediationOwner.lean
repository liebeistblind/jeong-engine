import Std
namespace RelationshipMediationOwner
inductive Side where | A | B
 deriving DecidableEq, BEq, Repr, Inhabited
open Side
def mirror : Side → Side | A => B | B => A
def admitted (recipient left source right : Side) (different : Bool) (p q : Nat) : Bool :=
 left == recipient && right == recipient && source == mirror recipient && (!different || p != q)
theorem mirror_involution (s : Side) : mirror (mirror s) = s := by cases s <;> rfl
theorem mirrored_owner_invariant (r a m b : Side) (d : Bool) (p q : Nat) :
 admitted (mirror r) (mirror a) (mirror m) (mirror b) d p q = admitted r a m b d p q := by
 cases r <;> cases a <;> cases m <;> cases b <;> rfl
theorem same_person_source_rejected (r a b : Side) (d : Bool) (p q : Nat) :
 admitted r a r b d p q = false := by cases r <;> cases a <;> cases b <;> rfl
theorem other_recipient_endpoint_rejected (r m b : Side) (d : Bool) (p q : Nat) :
 admitted r (mirror r) m b d p q = false := by cases r <;> cases m <;> cases b <;> rfl
theorem distinct_requirement (r : Side) (p : Nat) :
 admitted r r (mirror r) r true p p = false := by cases r <;> change (!true || p != p) = false <;> simp
theorem explicit_same_pillar_allowed (r : Side) (p : Nat) :
 admitted r r (mirror r) r false p p = true := by cases r <;> rfl
def side (n : Nat) : Side := if n % 2 = 0 then A else B
def code (b : Bool) : Nat := if b then 1 else 0
def main : IO Unit := do
 for r in [:2] do
  for a in [:2] do
   for m in [:2] do
    for b in [:2] do
     for d in [:2] do
      for p in [:4] do
       for q in [:4] do
        let x := admitted (side r) (side a) (side m) (side b) (d == 1) p q
        let y := admitted (mirror (side r)) (mirror (side a)) (mirror (side m)) (mirror (side b)) (d == 1) p q
        IO.println s!"{r} {a} {m} {b} {d} {p} {q} {code x} {code y}"
end RelationshipMediationOwner
def main : IO Unit := RelationshipMediationOwner.main
