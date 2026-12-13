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

const timeline = webchalk.newTimeline();
// timeline.gui.attachTimelinePane();
timeline.gui.attachPlaybackButtons();

webchalk.newSequence([
  Motion(circleGreen, '~translate', [{translate: '200px 200px'}])
]).finish();

const conn1 = drawConnector([circleGreen, 'closest-circumference'], [circleBlue, 'closest-circumference'],
  {markers: {B: {}}, curve: {crosswise: '30%'}, offset: '20px'}
);
const conn2 = drawConnector([circleBlue, 'closest-circumference'], [circleGreen, 'closest-circumference'],
  {markers: {B: {}}, curve: {crosswise: '30%'}, offset: '20px'}
);
webchalk.newSequence([
  ConnectorEntrance(conn2, '~trace', ['from-A'], {hideNowType: 'display-none', delay: 250}),
  ConnectorEntrance(conn1, '~trace', ['from-A'], {hideNowType: 'display-none', delay: 250}),
  Motion(circleGreen, '~translate', [{translate: '200px 200px'}]),
  Motion(circleGreen, '~translate', [{translate: '400px 200px'}]),
  Motion(circleGreen, '~translate', [{translate: '0 -700px'}]),
  Motion(circleBlue, '~translate', [{translate: '200px 350px'}]),
  Motion(circleBlue, '~translate', [{translate: '600px 0'}]),
]).play();
