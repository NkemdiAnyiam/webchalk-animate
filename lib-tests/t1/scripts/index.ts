import { webchalk } from "../../../src/index";

const {
  Entrance,
  Exit,
  Emphasis,
  Motion,
  TextEditor,
  ConnectorEntrance,
  ConnectorExit,
  Scroller,
  Transition,
} = webchalk.createAnimationClipFactories();

const {
  drawConnector
} = webchalk.shapes;

const circleBlue = document.querySelector('.circle.circle--blue');
const circleGreen = document.querySelector('.circle.circle--green');
const circleRed = document.querySelector('.circle.circle--red');

const timeline = webchalk.newTimeline();
// timeline.gui.attachTimelinePane();
timeline.gui.setKeyboardShortcuts({
  stepForward: 'ArrowRight',
  stepBackward: 'ArrowLeft',
  fastForward: 'F',
  toggleSkipping: 'S',
  pause: 'Space',
})
timeline.gui.attachPlaybackButtons();

webchalk.newSequence([
  Motion(circleGreen, '~translate', [{translate: '200px, 200px'}])
]).finish();

const conn1 = drawConnector([circleGreen, 'closest-circumference'], [circleBlue, 'closest-circumference'],
  {markers: {B: {}}, curve: {crosswise: '30%'}, offset: '20px'}
);
const conn2 = drawConnector([circleRed, 'center, middle'], [conn1.createRefPoint(`50%, 0px`), 'center, middle'],
  {markers: {B: {}}, curve: {crosswise: '0%'}, offset: '0px'}
);
timeline.addSequences([
  webchalk.newSequence([
    ConnectorEntrance(conn1, '~trace', ['from-A'], {hideNowType: 'display-none', delay: 250}),
    ConnectorEntrance(conn2, '~trace', ['from-A'], {hideNowType: 'display-none', delay: 250}),
    Motion(circleGreen, '~translate', [{translate: '200px, 200px'}]),
    Motion(circleGreen, '~translate', [{translate: '400px, 200px'}]),
    Motion(circleGreen, '~translate', [{translate: '0, -700px'}]),
    Motion(circleBlue, '~translate', [{translate: '200px, 350px'}]),
    Motion(circleBlue, '~translate', [{translate: '600px, 0'}]),
    Motion(circleRed, '~move-to', [conn1.createRefPoint(`50%, 0px`), {alignment: 'center, middle'}]),
    Motion(circleRed, '~translate', [{translate: '200px, 200px'}]),
    Motion(circleRed, '~move-to', [circleBlue, {alignment: 'center, middle', offsetToTarget: '50%, 0'}]),
  ]),
]);
