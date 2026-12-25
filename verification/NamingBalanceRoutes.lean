/- Private finite oracle. Elemental role families and ordered phonetic
   hypotheses, not a prediction or a validated naming rule. -/
namespace NamingRoute
abbrev Phase := Fin 5
-- family codes: peer, output, wealth, authority, resource.
def family (phase day : Phase) : Nat := (phase.val + 5 - day.val) % 5
def forward (a b : Phase) : Bool := (b.val + 5 - a.val) % 5 == 1
theorem day_peer : ∀ day : Phase, family day day = 0 := by decide
-- Fire/Metal alternatives relative to Metal day: authority or peer, not both.
theorem affricate_alternatives : family 1 3 = 3 ∧ family 3 3 = 0 := by decide
def opts (n : Nat) : List (Option Phase) :=
 match n with
 | 0 => [none]
 | 1 => [some 1]
 | 2 => [some 4]
 | 3 => [some 3]
 | _ => [some 1,some 3]
structure State where
 last : Option Phase := none
 mask : Nat := 0
 hasForward : Bool := false
 hasOther : Bool := false
deriving Repr
def add (s : State) (p : Option Phase) : State :=
 match s.last,p with
 | some a,some b =>
  {last := p,mask := s.mask ||| (2 ^ family b 3),hasForward := s.hasForward || forward a b,hasOther := s.hasOther || !(forward a b)}
 | _,some b => {s with last := p,mask := s.mask ||| (2 ^ family b 3)}
 | _,none => {s with last := none}
def evaluate (xs : List (Option Phase)) : State := xs.foldl add {}
def showState (s : State) : String :=
 s!"{(s.last.map (·.val)).getD 5},{s.mask},{s.hasForward},{s.hasOther}"
theorem single_affricate_never_two : ∀ p : Phase, (evaluate [some p]).mask ≠ 9 := by decide
theorem gap_resets : (evaluate [some (3:Phase),none,some (4:Phase)]).hasForward = false := by decide
end NamingRoute
def main : IO Unit := do
 for a in List.range 5 do
  for b in List.range 5 do
   for c in List.range 5 do
    for x in NamingRoute.opts a do
     for y in NamingRoute.opts b do
      for z in NamingRoute.opts c do
       IO.println s!"{a},{b},{c},{NamingRoute.showState (NamingRoute.evaluate [x,y,z])}"
