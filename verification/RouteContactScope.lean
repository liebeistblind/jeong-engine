inductive Scope where
  | none | both | one
  deriving DecidableEq, Repr

def routeContactScope (leftKnown rightKnown leftSelected rightSelected : Bool) : Scope :=
  if !leftKnown || !rightKnown || (!leftSelected && !rightSelected) then .none
  else if leftSelected && rightSelected then .both else .one

theorem symmetric (a b c d : Bool) : routeContactScope a b c d = routeContactScope b a d c := by
  cases a <;> cases b <;> cases c <;> cases d <;> decide

theorem noUnknownLeft (b c d : Bool) : routeContactScope false b c d = .none := by
  cases b <;> cases c <;> cases d <;> decide

theorem noUnknownRight (a c d : Bool) : routeContactScope a false c d = .none := by
  cases a <;> cases c <;> cases d <;> decide

theorem noOutsidePair (a b : Bool) : routeContactScope a b false false = .none := by
  cases a <;> cases b <;> decide

theorem exactSelectedScope : routeContactScope true true true true = .both := by decide

theorem outsideScope : routeContactScope true true true false = .one := by decide

def scopeName : Scope → String
  | .none => "none"
  | .both => "both-route-participants"
  | .one => "participant-and-outside-route"

def flag (v : Bool) : String := if v then "1" else "0"

def main : IO Unit := do
  for a in [false, true] do
    for b in [false, true] do
      for c in [false, true] do
        for d in [false, true] do
          IO.println ((String.intercalate " " ([a,b,c,d].map flag)) ++ " " ++ scopeName (routeContactScope a b c d))
