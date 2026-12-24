set_option maxRecDepth 100000
set_option maxHeartbeats 5000000

namespace Jeong

abbrev Evidence := Option Bool

def observations : Nat → List (List Evidence)
  | 0 => [[]]
  | n+1 => (observations n).flatMap (fun rest => [none :: rest, some false :: rest, some true :: rest])

def completions : List Evidence → List (List Bool)
  | [] => [[]]
  | none :: rest => (completions rest).flatMap (fun xs => [false :: xs, true :: xs])
  | some b :: rest => (completions rest).map (fun xs => b :: xs)

def minimum (row : List Evidence) : Nat := (row.filter (fun e => e == some true)).length
def maximum (row : List Evidence) : Nat := (row.filter (fun e => e != some false)).length
def supportCount (row : List Bool) : Nat := (row.filter id).length

def category (low high : Nat) : Nat :=
  if low >= 2 then 2 else if high == 0 then 0 else if low == 1 && high == 1 then 1 else 3

def independentCategory (counts : List Nat) : Nat :=
  if counts.all (fun n => n == 0) then 0
  else if counts.all (fun n => n == 1) then 1
  else if counts.all (fun n => decide (n >= 2)) then 2 else 3

def corroborates (row : List Evidence) : Bool :=
  let counts := (completions row).map supportCount
  let lo := minimum row
  let hi := maximum row
  counts.contains lo && counts.contains hi &&
    counts.all (fun n => decide (lo <= n) && decide (n <= hi)) &&
    (category lo hi == independentCategory counts)

theorem five_slot_bounds_and_category :
    (observations 5).all corroborates = true := by decide

theorem five_slot_patterns : (observations 5).length = 243 := by decide

def evidenceCode : Evidence → String
  | none => "u"
  | some false => "n"
  | some true => "s"

end Jeong

def main : IO Unit := do
  for row in Jeong.observations 5 do
    let lo := Jeong.minimum row
    let hi := Jeong.maximum row
    IO.println s!"{String.intercalate "" (row.map Jeong.evidenceCode)},{lo},{hi},{hi-lo},{Jeong.category lo hi}"
