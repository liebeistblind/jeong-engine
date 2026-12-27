/- Finite structural hypotheses only, not a theorem about actual Saju effects. -/
namespace StemCombinationMatching
def endpoints : List (Nat × Nat) := [(0,1),(0,2),(0,3),(1,2),(1,3),(2,3)]
def chosen (m : Nat) := (List.range 6).filter (fun i => m.testBit i)
def vertices (m : Nat) := (chosen m).flatMap (fun i => let e := endpoints[i]!; [e.1,e.2])
def valid (g m : Nat) : Bool :=
  (chosen m).all (fun i => g.testBit i) && (vertices m).Nodup
def count (m : Nat) := (chosen m).length
def options (g : Nat) := (List.range 64).filter (valid g)
def best (g : Nat) := ((options g).map count).foldl max 0
def winners (g : Nat) := (options g).filter (fun m => count m == best g)
def adjacent (g : Nat) := g &&& 41
theorem empty_feasible (g : Nat) : valid g 0 = true := by rfl
theorem no_three_disjoint : (List.range 64).all (fun m => !valid 63 m || count m ≤ 2) = true := by decide
theorem all_graphs_have_an_assignment : (List.range 64).all (fun g => !(winners g).isEmpty) = true := by decide
theorem all_graphs_direct_not_larger : (List.range 64).all (fun g => best (adjacent g) ≤ best g) = true := by decide
end StemCombinationMatching
def main : IO Unit := do
 for g in List.range 64 do
  let a := StemCombinationMatching.winners (StemCombinationMatching.adjacent g)
  let b := StemCombinationMatching.winners g
  IO.println s!"{g},{a.map toString |> String.intercalate ":"},{b.map toString |> String.intercalate ":"}"
