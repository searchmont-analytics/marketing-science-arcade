// Seconds in the edited recording. Motion has its own window so that the reveal
// lands on the spoken cue. The same timeline also runs without audio for captions.
function clip(
  speaker: 1 | 2,
  src: string,
  duration: number,
  motionStart: number,
  motionEnd: number,
  captions: [number, string][],
) {
  return { speaker, src, duration, motionStart, motionEnd, captions }
}

export const narration = {
  'arcade-1': clip(2, './voices/arcade-1.mp3', 10.25, 0.2, 6.2, [
    [0, 'Hey! I’m Glitch.'],
    [2, 'Pick a game, then tap a level.'],
    [4.1, 'See that green flask? That’s Lift Lab.'],
    [7, 'Let’s find out if a coupon actually sells more tickets.'],
  ]),
  'arcade-2': clip(2, './voices/arcade-2.mp3', 10.3, 0, 5.2, [
    [0, 'Watch that score climb.'],
    [1.3, '70 earns a star and opens the bonus round.'],
    [4.5, '85? Nice!'],
    [6.7, 'Only your best score counts, so replay all you want.'],
  ]),
  'arcade-3': clip(2, './voices/arcade-3.mp3', 11.32, 0, 3.7, [
    [0, 'Light up one star in each game, and there’s Max!'],
    [3.2, 'He thinks his ads caused every penny of growth.'],
    [6.7, 'Score 80 in the boardroom to take him down.'],
  ]),
  'budget-1': clip(1, './voices/budget-1.mp3', 11.64, 3.8, 8.3, [
    [0, 'Hi, I’m Dr. Nova.'],
    [2, 'Lock Social, Email and Events.'],
    [4.7, 'Now slide Search to the right.'],
    [6.7, 'See TV shrink?'],
    [8.4, 'Our budget stayed the same, and modeled profit went up.'],
  ]),
  'budget-2': clip(2, './voices/budget-2.mp3', 10.51, 0, 7.5, [
    [0, 'Follow that dot up the curve.'],
    [1.9, 'More spending, more sales. Easy, right?'],
    [5.3, 'Watch it flatten.'],
    [6.6, 'If the next dollar earns back less than a dollar, profit drops.'],
  ]),
  'budget-3': clip(1, './voices/budget-3.mp3', 11.67, 1.9, 8.9, [
    [0, 'Imagine turning off this month’s ads.'],
    [2.4, 'Keep underlying demand, the calendar effect,'],
    [5, 'and carryover from earlier ads.'],
    [7.6, 'That’s your counterfactual.'],
    [9.3, 'What would we expect without new spending?'],
  ]),
  'detective-1': clip(2, './voices/detective-1.mp3', 10.45, 0.25, 9.8, [
    [0, 'Two clicks for the price of one?'],
    [2.1, 'Check those timestamps.'],
    [3.8, 'It’s the same email click twice!'],
    [6.2, 'Remove the copy from credit, or Email gets an extra slice.'],
  ]),
  'detective-2': clip(1, './voices/detective-2.mp3', 11.6, 2.25, 6.6, [
    [0, 'Linear credit gives each touch $60.'],
    [2.9, 'Switch to Last touch, and Email gets all $120.'],
    [6.3, 'Same order, different credit.'],
    [8.5, 'Did the email cause the sale? We can’t tell.'],
  ]),
  'detective-3': clip(2, './voices/detective-3.mp3', 10.29, 2.8, 7.4, [
    [0, 'Wait. See that poster?'],
    [2, 'Our customer saw it before the first click.'],
    [4.8, 'Flag that blind spot.'],
    [6.4, 'We know the tracker missed something.'],
    [8.5, 'We don’t know what it was worth.'],
  ]),
  'lab-1': clip(1, './voices/lab-1.mp3', 11.4, 1.7, 5.8, [
    [0, 'Start with 10,000 people.'],
    [2.3, 'Slide treatment down to 50%,'],
    [4.7, 'and assign people at random.'],
    [6.8, 'Before you run the test, check that the offer'],
    [8.9, 'can’t leak into the control group.'],
  ]),
  'lab-2': clip(1, './voices/lab-2.mp3', 13.43, 5.5, 12.1, [
    [0, 'Take the treatment rate and subtract the control rate.'],
    [3.5, 'The gap is 2.4 percentage points.'],
    [7.4, 'For every 10,000 people,'],
    [9.5, 'that’s an estimated 240 extra orders.'],
  ]),
  'lab-3': clip(1, './voices/lab-3.mp3', 11.44, 1.4, 11.1, [
    [0, 'The dot is our best estimate.'],
    [2, 'See how the whole interval stays to the right of zero?'],
    [5.3, 'That supports a gain.'],
    [7.4, 'Choose Roll out here, and check costs before investing.'],
  ]),
  'lab-4': clip(2, './voices/lab-4.mp3', 10.81, 0.55, 10.5, [
    [0, 'Smaller test, wider line.'],
    [2.25, 'That dot looks good, but look left!'],
    [5.1, 'The line crosses zero.'],
    [6.8, 'A loss is still plausible.'],
    [8.5, 'Hit Retest before you bet the budget.'],
  ]),
  'court-1': clip(2, './voices/court-1.mp3', 10.97, 4.2, 8.9, [
    [0, 'Max says selling umbrellas makes people take taxis.'],
    [3.75, 'Really?'],
    [4.9, 'Tap those exhibits and check the times.'],
    [7.25, 'Huh. It started raining before either number went up.'],
  ]),
  'court-2': clip(1, './voices/court-2.mp3', 10.64, 0, 7.25, [
    [0, 'Draw an arrow from Rain to Umbrellas.'],
    [2.5, 'Now draw one from Rain to Taxis.'],
    [5, 'Rain can drive both numbers up,'],
    [7.25, 'even if buying an umbrella never changes anyone’s ride.'],
  ]),
  'court-3': clip(2, './voices/court-3.mp3', 10.14, 0.15, 6.3, [
    [0, 'Time for my favorite stamp.'],
    [1.9, 'Misleading!'],
    [3.2, 'Ask for days with similar rainfall.'],
    [5.55, 'That takes rain out of the spotlight,'],
    [7.5, 'but keep an eye out for other differences.'],
  ]),
  'boss-1': clip(1, './voices/boss-1.mp3', 11.51, 0, 3.9, [
    [0, 'Select the credit slot, then file the journey log.'],
    [3.7, 'It shows who got credit for a sale.'],
    [7.2, 'To say what caused last year’s growth,'],
    [9, 'we’d need a credible comparison.'],
  ]),
  'boss-2': clip(1, './voices/boss-2.mp3', 12.14, 2.35, 9, [
    [0, 'Pair similar regions.'],
    [1.6, 'Randomly hold one region in each pair out of the campaign.'],
    [5.65, 'See the comparison share reach half?'],
    [8.45, 'Keep ads out of those regions so we can measure the difference.'],
  ]),
  'boss-3': clip(1, './voices/boss-3.mp3', 11.81, 0.2, 10.7, [
    [0, 'Slide the response down to minus 25%.'],
    [3.4, 'We’re paying the same for weaker results.'],
    [6.5, 'Watch the bottom number turn red.'],
    [9, 'That equal split now predicts a loss.'],
  ]),
  'boss-4': clip(2, './voices/boss-4.mp3', 11.7, 0.1, 8.95, [
    [0, 'Check the board minutes, then hit Face the CEO.'],
    [3.2, 'Watch Max’s confidence drain!'],
    [5.65, 'Score 80 to get that meter down to 20%.'],
    [9.2, 'Turns out even Max has limits.'],
  ]),
}
