/- Arithmetic proof only: a proposed visible-stem exclusion preserves the
   fixed branch/season subtotal and all unexcluded physical contributions.
   No claim of actual binding, transformation, or predictive accuracy. -/
namespace JeongTimedStemExclusion

def removed (x : Int) (blocked : Bool) : Int := if blocked then x else 0
def kept (x : Int) (blocked : Bool) : Int := if blocked then 0 else x

def baseline (fixed x y z : Int) : Int := fixed + x + y + z
def bySubtraction (fixed x y z : Int) (a b c : Bool) : Int :=
 baseline fixed x y z - removed x a - removed y b - removed z c
def byRebuild (fixed x y z : Int) (a b c : Bool) : Int :=
 fixed + kept x a + kept y b + kept z c

theorem same_result (fixed x y z : Int) (a b c : Bool) :
 bySubtraction fixed x y z a b c = byRebuild fixed x y z a b c := by
 cases a <;> cases b <;> cases c <;>
 simp [bySubtraction, byRebuild, baseline, removed, kept] <;> omega

theorem no_exclusion (fixed x y z : Int) :
 bySubtraction fixed x y z false false false = baseline fixed x y z := by
 simp [bySubtraction, removed]

theorem retained_fixed_subtotal (fixed x y z : Int) :
 bySubtraction fixed x y z true true true = fixed := by
 simp [bySubtraction, baseline, removed] <;> omega

theorem structural_bound (fixed x y z : Int) (a b c : Bool)
 (hf : -240 ≤ fixed ∧ fixed ≤ 240)
 (hx : -30 ≤ x ∧ x ≤ 30) (hy : -30 ≤ y ∧ y ≤ 30) (hz : -30 ≤ z ∧ z ≤ 30) :
 -330 ≤ bySubtraction fixed x y z a b c ∧ bySubtraction fixed x y z a b c ≤ 330 := by
 rw [same_result]
 cases a <;> cases b <;> cases c <;> simp [byRebuild, kept] <;> omega

theorem two_axis_same (fixed x y z : Int × Int) (a b c : Bool) :
 (bySubtraction fixed.1 x.1 y.1 z.1 a b c,bySubtraction fixed.2 x.2 y.2 z.2 a b c) =
 (byRebuild fixed.1 x.1 y.1 z.1 a b c,byRebuild fixed.2 x.2 y.2 z.2 a b c) := by
 simp only [same_result]
end JeongTimedStemExclusion

def main : IO Unit := do
 let values : List Int := [-30,-20,-5,5,20,30]
 let fixeds : List Int := [-240,-120,0,120,240]
 for f in fixeds do
  for x in values do
   for y in values do
    for z in values do
     for a in [false,true] do
      for b in [false,true] do
       for c in [false,true] do
        IO.println s!"{f},{x},{y},{z},{if a then 1 else 0},{if b then 1 else 0},{if c then 1 else 0},{JeongTimedStemExclusion.bySubtraction f x y z a b c}"
