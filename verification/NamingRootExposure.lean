/- The whole clock-chart candidate set must agree, independently of order. -/
namespace NamingRootExposure
def exact (a b : List Nat) : Bool :=
 a.eraseDups.length == a.length && b.eraseDups.length == b.length &&
 a.length == b.length && b.all (fun k => a.contains k)
theorem distinct_permutation : exact [0,1,2] [2,0,1] = true := by decide
theorem missing_candidate : exact [0,1,2] [0,2] = false := by decide
theorem duplicate_candidate : exact [0,1,2] [0,0,2] = false := by decide
theorem duplicate_basis : exact [0,0] [0,0] = false := by decide
theorem differing_candidate : exact [0,1] [0,2] = false := by decide
def sequences : List (List Nat) :=
 [[]] ++ ([0,1,2].map fun a => [a]) ++
 ([0,1,2].flatMap fun a => [0,1,2].map fun b => [a,b]) ++
 ([0,1,2].flatMap fun a => [0,1,2].flatMap fun b => [0,1,2].map fun c => [a,b,c])
end NamingRootExposure
def main : IO Unit := do
 for a in NamingRootExposure.sequences do
  for b in NamingRootExposure.sequences do
   IO.println (if NamingRootExposure.exact a b then "1" else "0")
