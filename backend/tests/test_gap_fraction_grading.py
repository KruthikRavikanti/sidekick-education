"""Catalog-aligned fraction work is graded safely, so it can lead to a game."""
from fractions import Fraction

import pytest

from backend.gap.grading import extract_math_answer, grade_homework
from backend.tests.test_gap_homework import problem


@pytest.mark.parametrize('question,expected', [
    ('How many 1/4 pieces make 3/4?', Fraction(3)),
    ('How many 1/4 pieces make 1/2?', Fraction(2)),
    ('5 copies of 1/8 is what fraction?', Fraction(5, 8)),
    ('What fraction is 2 copies of 1/8?', Fraction(1, 4)),
])
def test_unit_fraction_questions_have_independently_computed_answers(question, expected):
    assert extract_math_answer(question) == expected


def test_visible_wrong_work_is_preserved_and_equivalent_fraction_is_accepted():
    item = problem(question='How many 1/4 pieces make 3/4?', answer='4')
    assert grade_homework(item).correctness == 'incorrect'
    assert item['student_work']['final_answer']['text'] == '4'
    equivalent = problem(question='What fraction is 2 copies of 1/8?', answer='1/4')
    assert grade_homework(equivalent).correctness == 'correct'


@pytest.mark.parametrize('question', [
    'How many 1/0 pieces make 3/4?',
    'How many 1/3 pieces make 1/4?',
    'What fraction is 99 copies of 1/8?',
    'What fraction is an unreadable number of copies of 1/8?',
])
def test_ambiguous_or_unsupported_unit_fraction_work_abstains(question):
    assert extract_math_answer(question) is None


# Common printed forms: directions above the arithmetic, mixed numbers, and lists to put in order.
# The numbers are invented; only the shapes follow real worksheets.

@pytest.mark.parametrize('question,expected', [
    ('Evaluate. Express the sum as a fraction. Show your thinking below.\n(1 ÷ 4) + (2 ÷ 5) =', Fraction(13, 20)),
    ('Add. Show your work.\n2/5 + 3/10 =', Fraction(7, 10)),
    ('2 1/3 + 1 1/4 =', Fraction(43, 12)),
    ('5 1/6 - 2 3/4 =', Fraction(29, 12)),
    ('(2 1/2 - 6/4) + 3 2/5 =', Fraction(22, 5)),
    ('Solve: 7/8 - 1/4 =', Fraction(5, 8)),
])
def test_directions_and_mixed_numbers_are_read_from_the_printed_arithmetic(question, expected):
    assert extract_math_answer(question) == expected


@pytest.mark.parametrize('question', [
    'Use the number line to show 1/2 + 1/4 =',
    'Part A: 3/4 + 1/8 =\nPart B: explain your answer.',
    '1 5/4 + 1 =',
    'Leo uses ______ feet of ribbon to make 3 bows.',
])
def test_text_that_is_not_only_arithmetic_still_abstains(question):
    assert extract_math_answer(question) is None


@pytest.mark.parametrize('answer,correctness', [('7/10', 'correct'), ('1 1/10', 'incorrect'), ('17/10', 'incorrect')])
def test_a_wrong_sum_after_printed_directions_counts_as_wrong(answer, correctness):
    item = problem(question='Evaluate. Express each sum as a fraction or mixed number.\n2/5 + 3/10 =', answer=answer)
    assert grade_homework(item).correctness == correctness


@pytest.mark.parametrize('answer', ['11/10', '1 1/10'])
def test_fraction_or_mixed_number_directions_accept_either_form(answer):
    item = problem(question='Evaluate. Express each sum as a fraction or mixed number.\n3/5 + 1/2 =', answer=answer)
    assert grade_homework(item).correctness == 'correct'


def test_mixed_number_sums_are_checked_exactly():
    assert grade_homework(problem(question='2 1/3 + 1 1/4 =', answer='3 7/12')).correctness == 'correct'
    assert grade_homework(problem(question='2 1/3 + 1 1/4 =', answer='3 2/7')).correctness == 'incorrect'


@pytest.mark.parametrize('question,answer,correctness', [
    ('9/8, 3/5, 2/3\nLeast Greatest', '3/5 2/3 9/8', 'correct'),
    ('9/8, 3/5, 2/3\nLeast Greatest', '9/8 3/5 2/3', 'incorrect'),
    ('9/8, 3/5, 2/3\nLeast Greatest', 'least 3/5, 2/3, 9/8 greatest', 'correct'),
    ('Order from greatest to least: 0.4, 0.38, 0.405', '0.405 > 0.4 > 0.38', 'correct'),
    ('Order from greatest to least: 0.4, 0.38, 0.405', '0.38, 0.4, 0.405', 'incorrect'),
])
def test_lists_put_in_order_are_graded(question, answer, correctness):
    assert grade_homework(problem(question=question, answer=answer)).correctness == correctness


def test_page_directions_can_give_the_order_for_a_bare_list():
    directions = [{'id': 'sidekick:worksheet-directions-1', 'content': {'text': 'Order the fractions from least to greatest.', 'uncertain': False}}]
    assert grade_homework(problem(question='5/6, 1/3, 1/2', answer='1/3, 1/2, 5/6'), directions).correctness == 'correct'
    assert grade_homework(problem(question='5/6, 1/3, 1/2', answer='5/6, 1/2, 1/3'), directions).correctness == 'incorrect'
    unsure = [{'id': 'sidekick:worksheet-directions-1', 'content': {'text': 'Order the fractions from least to greatest.', 'uncertain': True}}]
    assert grade_homework(problem(question='5/6, 1/3, 1/2', answer='1/3, 1/2, 5/6'), unsure).correctness == 'ungraded'


@pytest.mark.parametrize('question,answer', [
    ('9/8, 3/5, 2/3\nLeast Greatest', '3/5 2/3'),
    ('9/8, 3/5, 2/3\nLeast Greatest', '3/5 2/3 1 1/8'),
    ('Explain how you ordered 9/8, 3/5 and 2/3 from least to greatest.', '3/5 is the least because'),
    ('9/8, 3/5, 3/5\nLeast Greatest', '3/5 3/5 9/8'),
    ('Round to the nearest tenth.\n2.35 + 1.12 =', '3.5'),
])
def test_incomplete_lists_explanations_and_rounding_are_left_to_a_person(question, answer):
    assert grade_homework(problem(question=question, answer=answer)).correctness == 'ungraded'


@pytest.mark.parametrize('question,answer,correctness', [
    ('Simplify.\n6/8 =', '3/4', 'correct'),
    ('Simplify.\n6/8 =', '6/8', 'incorrect'),
    ('Simplify.\n9/4 =', '2 1/4', 'correct'),
    ('Simplify.\n3 + 4 × 2 =', '11', 'correct'),
    ('Write each answer in simplest form.\n6/3 =', '2', 'correct'),
    ('Write each answer in simplest form.\n6/3 =', '6/3', 'incorrect'),
])
def test_simplify_asks_for_lowest_terms_and_whole_numbers_count(question, answer, correctness):
    assert grade_homework(problem(question=question, answer=answer)).correctness == correctness


@pytest.mark.parametrize('question,answer,correctness', [
    ('Write 1 3/4 as an improper fraction.\n1 3/4 =', '7/4', 'correct'),
    ('Write 1 3/4 as an improper fraction.\n1 3/4 =', '1 3/4', 'incorrect'),
    ('Write each mixed number as an improper fraction.\n2 1/3 =', '2 1/3', 'incorrect'),
    ('Write 7/4 as a mixed number.\n7/4 =', '1 3/4', 'correct'),
    ('Write 7/4 as a mixed number.\n7/4 =', '7/4', 'incorrect'),
    ('Write 0.75 as a fraction.\n0.75 =', '3/4', 'correct'),
    ('Write 0.75 as a fraction.\n0.75 =', '0.75', 'incorrect'),
    # With no form named, copying the number would look right, and equivalent fractions have many answers.
    ('Write an equivalent fraction.\n3/4 = ___', '6/8', 'ungraded'),
    ('Write an equivalent fraction.\n3/4 = ___', '3/4', 'ungraded'),
    ('3/4 = ___', '3/4', 'ungraded'),
])
def test_rewriting_one_number_is_checked_only_against_a_named_form(question, answer, correctness):
    assert grade_homework(problem(question=question, answer=answer)).correctness == correctness
