import { shadowStyleSheet } from "../styles/shadowStyleSheet";
import { createElFromString, escapeHtml, repositionPopover } from "../5_utils/helpers";
import { KeyboardShortcutOptions } from "../5_utils/interfaces";
import { WebchalkPlaybackButtonElement } from "./WebchalkPlaybackButtonElement";
import { AnimTimeline } from "../1_playbackStructures/AnimationTimeline";

const hostStyleSheet = new CSSStyleSheet();
hostStyleSheet.replaceSync(
  /*css*/`:host {
    display: inline-block;
    --webchalk-playback-button-press-color: #db0000;
    --webchalk-playback-button-hold-color: #62B720;
    --webchalk-playback-button-disabled-color: gray;
    --webchalk-playback-button-background-color: #121213;
    --webchalk-playback-button-symbol-color: white;
  }
  
  :host(:not([custom-location])) {
    position: fixed;
    bottom: 0;
    right: 0;
    z-index: calc(infinity);
  }`
);

export class WebchalkPlaybackButtonsContainerElement extends HTMLElement {
  /**@internal*/ static addToCustomElementRegistry() { customElements.define('webchalk-playback-buttons-container', WebchalkPlaybackButtonsContainerElement); }

  buttonsContainerElement: HTMLDivElement;
  controlsButton: HTMLButtonElement;

  animTimeline?: AnimTimeline;

  constructor() {
    super();
    const shadow = this.attachShadow({mode: 'open'});
    shadow.adoptedStyleSheets = [hostStyleSheet, shadowStyleSheet];

    const htmlString = /*html*/`
    <div class="playback-buttons-container">
      <div class="playback-buttons-container__inner-wrapper">
        <div class="playback-buttons-container__timeline-controls-button-container">
          <button class="playback-buttons-container__timeline-controls-button btn" popovertarget="playback-buttons-container__timeline-controls-wrapper">
            <svg class="btn-icon" viewBox="0 0 12 12" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" xmlns:serif="http://www.serif.com/" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:2;">
                <g transform="matrix(1,0,0,1,-752.589,-1174)">
                    <g transform="matrix(0.25,0,0,0.25,758.589,1180)">
                        <g transform="matrix(1,0,0,1,-24,-24)">
                            <g id="Layer-1" serif:id="Layer 1">
                                <path id="path2989" d="M24.04,0.143C22.664,0.143 21.314,0.267 20.001,0.49L19.361,7.276C18.004,7.654 16.72,8.183 15.518,8.861L10.274,4.529C8.059,6.097 6.12,8.024 4.553,10.239L8.895,15.483C8.218,16.683 7.677,17.97 7.299,19.326L0.525,19.966C0.301,21.279 0.177,22.629 0.177,24.005C0.177,25.384 0.3,26.729 0.525,28.044L7.299,28.684C7.677,30.04 8.218,31.327 8.895,32.527L4.563,37.771C6.128,39.98 8.054,41.917 10.263,43.482L15.518,39.139C16.72,39.817 18.003,40.356 19.361,40.735L20.001,47.52C21.314,47.744 22.664,47.857 24.04,47.857C25.416,47.857 26.755,47.744 28.068,47.52L28.708,40.735C30.066,40.356 31.349,39.817 32.551,39.139L37.806,43.482C40.015,41.917 41.941,39.98 43.506,37.771L39.174,32.527C39.851,31.327 40.392,30.04 40.77,28.684L47.544,28.044C47.769,26.729 47.892,25.384 47.892,24.005C47.892,22.628 47.768,21.279 47.544,19.966L40.77,19.326C40.392,17.97 39.851,16.683 39.174,15.483L43.517,10.239C41.949,8.024 40.01,6.097 37.795,4.529L32.551,8.861C31.349,8.183 30.065,7.654 28.708,7.276L28.067,0.49C26.754,0.267 25.415,0.143 24.039,0.143L24.04,0.143ZM24.04,14.919C29.058,14.919 33.116,18.988 33.116,24.006C33.116,29.024 29.058,33.093 24.04,33.093C19.022,33.093 14.953,29.024 14.953,24.006C14.953,18.988 19.022,14.919 24.04,14.919Z" style="fill-rule:nonzero;"/>
                            </g>
                        </g>
                    </g>
                </g>
            </svg>
          </button>

          <div class="timeline-controls-wrapper" id="playback-buttons-container__timeline-controls-wrapper" popover>

            <div class="timeline-controls-wrapper__control timeline-controls-wrapper__control--jump timeline-controls-wrapper__control--jump--step">
              <label class="timeline-controls-wrapper__control-label" for="playback-buttons-container__jump-input--step">Step</label>
              <div class="timeline-controls-wrapper__jump-selection-container">
                <div class="timeline-controls-wrapper__jump-input-wrapper" onclick="this.querySelector('input').focus()">
                  <input
                    id="playback-buttons-container__jump-input--step" class="timeline-controls-wrapper__jump-input timeline-controls-wrapper__jump-input--step" type="text" list="playback-buttons-container__jump-datalist--step"
                  />
                  <datalist name="playback-buttons-container__jump-datalist--step" id="playback-buttons-container__jump-datalist--step" class="timeline-controls-wrapper__jump-datalist">
                  </datalist>
                </div>
                <button class="timeline-controls-wrapper__jump-button jump-button">
                  <svg class="sequence__control-icon jump-button__icon" viewBox="0 0 12 11" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" xmlns:serif="http://www.serif.com/" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:2;">
                      <g transform="matrix(1,0,0,1,-1816,-1259.5)">
                        <g transform="matrix(1,0,0,0.983239,-180,15.3245)">
                          <path d="M1996,1265.38C1998.93,1270.29 2001.98,1269.89 2003,1270.04L2003,1267.89L2008,1272.36L2003,1276.57L2003,1274.79C2002.57,1274.71 1996.05,1273.85 1996,1265.38Z"/>
                        </g>
                      </g>
                  </svg>
                </button>
              </div>
            </div>
            
            <div class="timeline-controls-wrapper__control timeline-controls-wrapper__control--jump timeline-controls-wrapper__control--jump--tag">
              <label class="timeline-controls-wrapper__control-label" for="playback-buttons-container__jump-input--tag">Tag</label>
              <div class="timeline-controls-wrapper__jump-selection-container">
                <div class="timeline-controls-wrapper__jump-input-wrapper" onclick="this.querySelector('input').focus()">
                  <input
                    id="playback-buttons-container__jump-input--tag" class="timeline-controls-wrapper__jump-input timline-controls-wrapper__jump-input--tag" type="text" list="playback-buttons-container__jump-datalist--tag"
                  />
                  <datalist name="playback-buttons-container__jump-datalist--tag" id="playback-buttons-container__jump-datalist--tag" class="timeline-controls-wrapper__jump-datalist">
                  </datalist>
                </div>
                <button class="timeline-controls-wrapper__jump-button jump-button">
                  <svg class="sequence__control-icon jump-button__icon" viewBox="0 0 12 11" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" xmlns:serif="http://www.serif.com/" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:2;">
                      <g transform="matrix(1,0,0,1,-1816,-1259.5)">
                        <g transform="matrix(1,0,0,0.983239,-180,15.3245)">
                          <path d="M1996,1265.38C1998.93,1270.29 2001.98,1269.89 2003,1270.04L2003,1267.89L2008,1272.36L2003,1276.57L2003,1274.79C2002.57,1274.71 1996.05,1273.85 1996,1265.38Z"/>
                        </g>
                      </g>
                  </svg>
                </button>
              </div>
            </div>

            <div class="timeline-controls-wrapper__control timeline-controls-wrapper__control--jump timeline-controls-wrapper__control--jump--heading">
              <label class="timeline-controls-wrapper__control-label" for="playback-buttons-container__jump-input--tag">Heading</label>
              <div class="timeline-controls-wrapper__jump-selection-container">
                <div class="timeline-controls-wrapper__jump-input-wrapper" onclick="this.querySelector('input').focus()">
                  <input
                    id="playback-buttons-container__jump-input--heading" class="timeline-controls-wrapper__jump-input timline-controls-wrapper__jump-input--heading" type="text" list="playback-buttons-container__jump-datalist--heading"
                  />
                  <datalist name="playback-buttons-container__jump-datalist--heading" id="playback-buttons-container__jump-datalist--heading" class="timeline-controls-wrapper__jump-datalist">
                  </datalist>
                </div>
                <button class="timeline-controls-wrapper__jump-button jump-button">
                  <svg class="sequence__control-icon jump-button__icon" viewBox="0 0 12 11" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xml:space="preserve" xmlns:serif="http://www.serif.com/" style="fill-rule:evenodd;clip-rule:evenodd;stroke-linejoin:round;stroke-miterlimit:2;">
                      <g transform="matrix(1,0,0,1,-1816,-1259.5)">
                        <g transform="matrix(1,0,0,0.983239,-180,15.3245)">
                          <path d="M1996,1265.38C1998.93,1270.29 2001.98,1269.89 2003,1270.04L2003,1267.89L2008,1272.36L2003,1276.57L2003,1274.79C2002.57,1274.71 1996.05,1273.85 1996,1265.38Z"/>
                        </g>
                      </g>
                  </svg>
                </button>
              </div>
            </div>

          </div>
    
        </div>
        </div>
      </div>
    </div>
    `;

    const template = document.createElement('template');
    template.innerHTML = htmlString;
    const element = template.content.cloneNode(true);
    shadow.append(element);
    this.buttonsContainerElement = this.shadowRoot!.querySelector('.playback-buttons-container') as HTMLDivElement;
    this.controlsButton = this.buttonsContainerElement.querySelector('.playback-buttons-container__timeline-controls-button') as HTMLButtonElement;

    
    this.attachJumpButtonListeners();
    this.attachControlsButtonListener();
  }

  private connectedCallback() {
    if (this.parentElement !== document.querySelector('.webchalk-assets-container')) {
      this.setAttribute('custom-location', '');
    }
  }

  remove() {
    super.remove();
    this.animTimeline = undefined;
  }

  addButton(
    action: WebchalkPlaybackButtonElement['action'],
    options: {allowHolding?: boolean, keyboardShortcuts?: KeyboardShortcutOptions} = {}
  ): WebchalkPlaybackButtonElement {
    const {
      allowHolding = false,
      keyboardShortcuts = {},
    } = options;

    const shortcut = keyboardShortcuts[
      action.replaceAll(/(\-)(.)/g, (match, dash, letter) => letter.toUpperCase()) as keyof typeof keyboardShortcuts
    ] ?? null;

    const button = createElFromString(/*html*/`
      <webchalk-playback-button
        action="${action}"
        ${shortcut ? `shortcut="${shortcut}"` : ''}
        ${allowHolding ? `allow-holding` : ''}
      >
      </webchalk-playback-button>
    `) as WebchalkPlaybackButtonElement;

    // (controls button is always re-appended to force it to remain the last button in the list)
    this.buttonsContainerElement.querySelector('.playback-buttons-container__inner-wrapper')!.append(button, this.controlsButton.parentElement!);
    return button;
  }

  attachJumpButtonListeners() {
    for (const jumpType of ['step', 'tag', 'heading']) {
      // read jump position from input and then jump to that position when button is pressed
      const jumpButtonEl = this.shadowRoot!.querySelector(`.timeline-controls-wrapper__control--jump--${jumpType} .timeline-controls-wrapper__jump-button`) as HTMLButtonElement;
      jumpButtonEl.addEventListener('click', (e) => {
        const inputEl = (e.currentTarget as HTMLButtonElement)
          .closest('.timeline-controls-wrapper__jump-selection-container')
          ?.querySelector('.timeline-controls-wrapper__jump-input') as HTMLInputElement;
        
          switch(jumpType) {
            case 'step': {
              const stepNumber = Number(inputEl.value);
              if (!stepNumber) { return; }
              this.animTimeline?.jumpToStep(stepNumber - 1);
            }
            break;
            case 'tag': {
              const tag = inputEl.value;
              if (!tag) { return; }
              this.animTimeline?.jumpToSequenceTag(tag);
            }
            break;
            case 'heading': {
              const headingText = inputEl.value;
              if (!headingText) { return; }
              const headingSpecifics = JSON.parse(inputEl.value);
              this.animTimeline?.jumpToSequenceHeading(headingSpecifics);
            }
            break;
          }
      });
      
      // treat pressing Enter inside the input as pressing the jump button
      const inputEl = jumpButtonEl.closest('.timeline-controls-wrapper__jump-selection-container')?.querySelector('.timeline-controls-wrapper__jump-input') as HTMLInputElement;
      inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const jumpButtonEl = (e.currentTarget as HTMLInputElement)
            .closest('.timeline-controls-wrapper__jump-selection-container')
            ?.querySelector('.timeline-controls-wrapper__jump-button') as HTMLButtonElement;
          jumpButtonEl.click();
        }
      });
      
      inputEl.addEventListener('mousedown', (e) => {
        (e.currentTarget as HTMLInputElement).value = '';
        this.updateJumpDatalist(jumpType as 'step' | 'tag' | 'heading');
      });
      inputEl.addEventListener('click', (e) => {
        try { (e.currentTarget as HTMLInputElement).showPicker?.(); }
        catch(e) {}
      });
    }
  }

  attachControlsButtonListener() {
    const controlsWrapperEl = this.shadowRoot!.querySelector(".timeline-controls-wrapper") as HTMLElement;
    controlsWrapperEl.addEventListener('toggle', (e) => {
      const controlsWrapperEl = e.currentTarget as HTMLElement;

      if (e.newState === 'closed') {
        // To prevent flash of positioning styling when popover is eventually reopened.
        controlsWrapperEl.toggleAttribute('popover-visible', false);
        return;
      }

      repositionPopover(controlsWrapperEl);

      controlsWrapperEl.toggleAttribute('popover-visible', true);
    });
  }

  updateJumpDatalist(jumpType: 'step' | 'tag' | 'heading') {
    switch(jumpType) {
      // update step number datalist
      case 'step': {
        const datalistEl = this.shadowRoot!.querySelector('.timeline-controls-wrapper__control--jump--step .timeline-controls-wrapper__jump-datalist') as HTMLDataListElement;
        const frag = new DocumentFragment();
        for (let i = datalistEl.childElementCount; i < this.animTimeline!.getHierarchy('numSequences'); ++i) {
          frag.appendChild(createElFromString(/*html*/`<option value="${i + 1}">${i + 1}</option>`));
        }
        datalistEl.appendChild(frag);
      }
      break;

      // update jump tag datalist
      case 'tag': {
        const datalistEl = this.shadowRoot!.querySelector('.timeline-controls-wrapper__control--jump--tag .timeline-controls-wrapper__jump-datalist') as HTMLDataListElement;
        const frag = new DocumentFragment();
        const uniqueJumpTags = [...new Set(this.animTimeline!.getHierarchy('sequences').map(sequence => sequence.getJumpTag()))].filter(str => str);
        for (let i = 0; i < uniqueJumpTags.length; ++i) {
          const str = escapeHtml(uniqueJumpTags[i]);
          frag.appendChild(createElFromString(/*html*/`<option value="${str}">${str}</option>`));
        }
        datalistEl.innerHTML = '';
        datalistEl.appendChild(frag);
      }
      break;

      // update heading datalist
      case 'heading': {
        const datalistEl = this.shadowRoot!.querySelector('.timeline-controls-wrapper__control--jump--heading .timeline-controls-wrapper__jump-datalist') as HTMLDataListElement;
        const frag = new DocumentFragment();
        const headingsObjs = [...this.animTimeline!.getHierarchy('sequences').map(sequence => sequence.getHeadings())].filter(headings => Boolean(headings));
        const headingSpecifics: {h2?: string, h3?: string, h4?: string, h5?: string, h6?: string} = {};

        for (let i = 0; i < headingsObjs.length; ++i) {
          const headings = headingsObjs[i]!;
          for (const [level, text] of Object.entries(headings)) {
            const levelNumber = Number(level[1]);
            const safeText = escapeHtml(text);

            // Set the entry corresponding to the current to the new heading text and then clear the deeper levels.
            headingSpecifics[level as keyof typeof headingSpecifics] = safeText;
            for (let j = levelNumber + 1; j <= 6; ++j) { delete headingSpecifics[`h${j}` as keyof typeof headingSpecifics]; }

            // create option whose value is the full heading path to the current heading level
            const optionEl = createElFromString(/*html*/`<option>${'#'.repeat(levelNumber)} ${safeText}</option>`);
            optionEl.setAttribute('value', JSON.stringify(headingSpecifics));

            frag.appendChild(optionEl);
          }
        }
        datalistEl.innerHTML = '';
        datalistEl.appendChild(frag);
      }
      break;
      
      default: throw new RangeError(`Invalid jumpType ${jumpType}.`);
    }
  }
}
