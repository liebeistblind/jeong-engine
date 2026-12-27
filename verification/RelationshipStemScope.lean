/- Enumerate physical matchings independently of the production dynamic program.
   Positions 0..3 belong to A, 4..7 to B; the scopes use actual membership. -/
import Std
namespace RelationshipStemScope
abbrev Pair := Nat × Nat
def enumerate : Nat → List Nat → List (List Pair)
  | _, [] => [[]]
  | 0, _ => []
  | fuel+1, a::rest =>
    enumerate fuel rest ++ (rest.flatMap fun b =>
      (enumerate fuel (rest.filter (· != b))).map fun p => (a,b)::p)
def allEight := enumerate 8 (List.range 8)
def belongsA (p : Nat) : Bool := p < 4
def cross (p : Pair) : Bool := belongsA p.1 != belongsA p.2
def allowed (stems : List Nat) (mode : Nat) (p : Pair) : Bool :=
  ((stems[p.1]! + 5) % 10 == stems[p.2]!) &&
    (mode != 0 || cross p) && (mode != 1 || !cross p)
def accepted (stems : List Nat) (mode : Nat) := allEight.filter (fun m => m.all (allowed stems mode))
def best (stems : List Nat) (mode : Nat) :=
  let good := accepted stems mode
  let maximum := good.foldl (fun n m => max n m.length) 0
  good.filter (fun m => m.length == maximum)
def sample (i : Nat) : List Nat :=
  if i < 3 then [[0,5,0,5,5,0,5,0],[0,0,0,0,5,5,5,5],[1,6,2,7,1,6,2,7]][i]!
  else (List.range 8).map fun j => (i*7+j*3+(i/(j+1))*5+j*j) % 10
def mask (xs : List Pair) := xs.foldl (fun n (a,b) => n + 2^(a*8+b)) 0
set_option maxRecDepth 10000 in
theorem physicalCapacity : allEight.all (fun p =>
  p.length ≤ 4 && (p.flatMap fun (a,b) => [a,b]).eraseDups.length == 2*p.length) = true := by native_decide
-- Independent finite check: each model's maximum is valid in the shared capacity.
def scopeBounds : Bool := (List.range 72).all fun i =>
  let s := sample i
  let c := ((best s 0).head!).length
  let w := ((best s 1).head!).length
  let j := ((best s 2).head!).length
  c ≤ j && w ≤ j && j ≤ c+w
set_option maxRecDepth 100000 in
set_option maxHeartbeats 0 in
theorem checkedScopeBounds : scopeBounds = true := by native_decide
end RelationshipStemScope
def main : IO Unit := do
  for i in List.range 72 do
    for m in List.range 3 do
      let rows := RelationshipStemScope.best (RelationshipStemScope.sample i) m
      IO.println s!"{i},{m},{String.intercalate ";" (rows.map fun r => toString (RelationshipStemScope.mask r))}"
