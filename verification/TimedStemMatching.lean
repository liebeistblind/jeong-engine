/- Finite independent oracle: enumerate all disjoint physical matchings first,
   then apply the declared symbolic stem-pair and layer policies. -/
import Std
namespace TimedStemMatching
abbrev Pair := Nat × Nat
def enumerate : Nat → List Nat → List (List Pair)
  | _, [] => [[]]
  | 0, _ => []
  | fuel+1, a::rest =>
    enumerate fuel rest ++ (rest.flatMap fun b =>
      (enumerate fuel (rest.filter (· != b))).map fun p => (a,b)::p)

def locations (ps : List Pair) := ps.flatMap fun (a,b) => [a,b]
def allEight := enumerate 8 (List.range 8)
def allEightUnique : Bool := allEight.all fun p => (locations p).eraseDups.length == (locations p).length
def allEightBounded : Bool := allEight.all fun p => p.length ≤ 4
set_option maxRecDepth 10000 in
theorem eightCapacity : allEightBounded = true := by native_decide
set_option maxRecDepth 10000 in
theorem eightDisjoint : allEightUnique = true := by native_decide

def paired (a b : Nat) : Bool :=
  (a + 5) % 10 == b
def allowed (stems : List Nat) (model : Nat) (p : Pair) : Bool :=
  let (a,b) := p
  paired (stems[a]!) (stems[b]!) &&
  (model != 0 || (a < 4 && b < 4)) &&
  (model != 1 || a < 4 || b < 4)
def solutions (stems : List Nat) (model : Nat) : Nat × Nat :=
  let good := allEight.filter (fun m => m.all (allowed stems model))
  let maximum := good.foldl (fun n m => max n m.length) 0
  (maximum,(good.filter (fun m => m.length == maximum)).length)
def sample (i : Nat) : List Nat :=
  (List.range 8).map fun j => (i*7+j*3+(i/(j+1))*5+j*j) % 10
end TimedStemMatching
def main : IO Unit := do
  IO.println s!"all_matchings,{TimedStemMatching.allEight.length}"
  for i in List.range 64 do
    for model in List.range 3 do
      let stems := TimedStemMatching.sample i
      let (size,count) := TimedStemMatching.solutions stems model
      IO.println s!"{i},{model},{size},{count}"
