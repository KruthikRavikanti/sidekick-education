"""Skill names a family can read. The skill map writes some names the way a standard does ("Know a/b is a copies of 1/b"), and they
stand under a game's title on a child's page. The map itself keeps its own words: matching, search and the writers use them."""

SHOWN = {
    '1.OA.D.8-2': 'Find the missing first number, like ? - 3 = 5',
    '3.NF.A.1-1': 'Know 1/4 is one of 4 equal parts of a whole',
    '3.NF.A.1-2': 'Know 3/4 is three pieces of 1/4',
    '3.NF.A.2-1': 'Split 0 to 1 into equal parts to find a fraction like 1/4',
    '3.NF.A.2-2': 'Mark 3/4 on a number line by counting 1/4s from 0',
    '4.NF.B.4-1': 'Know 3/4 is 3 × 1/4',
    '4.MD.A.3-1': 'Use the rules for area and perimeter of a rectangle',
    '5.NF.B.3-1': 'Know a fraction is a division: 3/4 = 3 ÷ 4',
    '5.MD.C.5-1': 'Pack a box and see why volume is length × width × height',
    '5.MD.C.5-2': 'Find a box’s volume with length × width × height',
    '6.RP.A.2-1': 'Find the unit rate for a ratio, like 6 miles in 2 hours',
    '6.EE.B.7-1': 'Solve equations like x + 5 = 12',
    '6.G.A.2-2': 'Find a box’s volume when the sides are fractions',
    '7.NS.A.1-2': 'Show adding on a number line, also with negative numbers',
    '7.EE.B.4-1': 'Solve equations like 2x + 3 = 11 and 2(x + 3) = 14',
}


def shown(subskill_id, name):
    return SHOWN.get(subskill_id, name)
