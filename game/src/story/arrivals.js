// What happens the first time Pell steps into each place: a line or two that sets the scene.
export async function onEnter(g, sceneId) {
  if (sceneId === 'postOffice') {
    await g.wait(0.4);
    await g.say('pell', 'Last round of the year. Wendle said there was one letter left.');
  } else if (sceneId === 'quay') {
    await g.say('pell', 'Wick Quay. And out there, dark as a snuffed candle, Hollowmere Light.');
  } else if (sceneId === 'market') {
    await g.say('brine', 'Pies! Hot eel pies! Paid for in news!');
  } else if (sceneId === 'clock') {
    await g.say('pell', 'Tock\'s loft. It\'s far too quiet for the inside of a clock.');
  } else if (sceneId === 'rock') {
    await g.say('osk', 'Hollowmere Rock. I\'ll hold the boat.');
  } else if (sceneId === 'lampRoom') {
    await g.say('pell', 'Two hundred and twelve steps. The lamp room smells of salt and old oil and gulls.');
  }
}
