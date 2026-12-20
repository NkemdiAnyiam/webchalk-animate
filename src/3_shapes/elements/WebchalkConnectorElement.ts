import { CustomErrorClasses } from "../../5_utils/errors";
import { computePerpendicularUnitVector, computeUnitVector, createElFromString, equalWithinTol, getBoundingClientRectOfHidden, parseMultiUnitPathPlacement, parseMultiUnitPlacement } from "../../5_utils/helpers";
import { CssYAlignment, DOMElement, MultiUnitOrderedPairString, MultiUnitPathPlacement, MultiUnitPlacementX, MultiUnitPlacementY, ParsedMultiUnitPlacement, percentage, pixels } from "../../5_utils/interfaces";
import { shadowStyleSheet } from "../../styles/shadowStyleSheet";
import { ShapeFactoryFunctions } from "../ShapeFactoryFunctions";

const hostStyleSheet = new CSSStyleSheet();
hostStyleSheet.replaceSync(
  /*css*/`:host {
    /* marker opacity property registered in injectGlobals() */
    --marker-a-opacity: 1;
    --marker-b-opacity: 1;
    position: absolute !important;
    top: 0 !important;
    left: 0 !important;
    stroke: black;
    fill: none;
    stroke-width: 3px;
    line-height: 0 !important;
    display: initial;
    pointer-events: none;
  }`
);

/**
 * An object containing configuration options to define the styling, location, and behavior of a new connector.
 * 
 * @see {@link ShapeFactoryFunctions.drawConnector}
 * 
 * @category Interfaces
 * @interface
 */
export type DrawConnectorConfig = {
  /**
   * A tuple specifying the location in the DOM where the connector should be inserted. If `null`, the connector will not
   * be automatically inserted to the DOM.
   * @defaultValue
   * ```ts
   * ['last-child', document.querySelector('.webchalk-assets-container')]
   * ```
   */
  domLocation: [where: 'before' | 'after' | 'first-child' | 'last-child', element: Element | null | undefined] | null;

  /**
   * If `true`, the endpoints of the connector will continuously update to match any positional changes in the target elements.
   * @remarks
   * If {@link DrawConnectorConfig.domLocation|domLocation} is used to insert the connector close to the target endpoints
   * and neither endpoints will undergo transformations, specifying `false` is appropriate for optimization since the
   * target elements will not be moving with respect to the connector.
   * @defaultValue
   * ```ts
   * true
   * ```
   */
  autoRedrawEnabled: boolean;

  /**
   * An array of CSS classes that will be added to the connector's HTML class attribute.
   */
  cssClasses: string[];

  /**
   * An id that will be applied to the connectors HTML id attribute.
   */
  cssId: string;

  /**
   * An object for adding a marker shape at the connector's points.
   */
  markers: {
    /**
     * An object whose presence indicates to add a marker to point A. The marker size can optionally be set as well.
     * If `null` is provided instead of an object, the marker is removed.
     */
    A?: ConnectorMarkerDimensions | null;
    /**
     * An object whose presence indicates to add a marker to point B. The marker size can optionally be set as well.
     * If `null` is provided instead of an object, the marker is removed.
     */
    B?: ConnectorMarkerDimensions | null;
  };

  /**
   * An object for adding a curve to the connector.
   */
  curve: {
    /**
     * A string indicating the displacement of the curve's anchor point along the length of the connector.
     * Acceptable formats:
     *  * {@link percentage} (such as `"50%"`).
     *  * {@link pixels} (such as `"12px"`).
     *  * {@link CssXAlignment} (such as `"center"` (which is equivalent to `"50%"`) and `"left"` (which is equivalent to `"0%"`)).
     *  * {@link percentage} (+|-) {@link pixels} or {@link pixels} (+|-) {@link percentage} (such as `"50% - 12px"` and `"30px - 20%"`).
     *  * {@link CssXAlignment} (+|-) ({@link pixels}|{@link percentage}) (such as `"left + 50%"` and `"center - 12px"`).
     * 
     * @defaultValue
     * ```ts
     * '50%'
     * ```
     */
    lengthwise?: MultiUnitPlacementX;
    /**
     * A string indicating the displacement of the curve's anchor point perpendicular to the connector.
     * Acceptable formats:
     *  * {@link percentage} (such as "50%").
     *  * {@link pixels} (such as "12px").
     *  * {@link percentage} (+|-) {@link pixels} or {@link pixels} (+|-) {@link percentage} (such as "50% - 12px" and "30px - 20%").
     * 
     * @defaultValue
     * ```ts
     * '0%'
     * ```
     */
    crosswise?: Exclude<MultiUnitPlacementY, CssYAlignment>;
    /**
     * If `true`, the curve will be flipped across the connector.
     * @defaultValue
     * ```ts
     * false
     * ```
     */
    mirrored?: boolean;
  };

  /**
   * A string indicating the perpendicular displacement of the connector.
   * For example, if the connector happens to be a vertical line, the offset will move the connector horizontally.
   * Acceptable formats:
   *  * {@link percentage} (such as "50%").
   *  * {@link pixels} (such as "12px").
   *  * {@link percentage} (+|-) {@link pixels} or {@link pixels} (+|-) {@link percentage} (such as "50% - 12px" and "30px - 20%").
   */
  offset: Exclude<MultiUnitPlacementY, CssYAlignment>;
};

/**
 * An object specifying the width and height of a marker at a point for a {@link WebchalkConnectorElement}.
 * 
 * @category Subtypes
 */
export type ConnectorMarkerDimensions = {
  /**
   * A string representing the width of the marker in pixels.
   * Example:
   *  * `{width: '10px'}`
   * 
   * @defaultValue
   * ```ts
   * '10px'
   * ```
   */
  width?: `${number}${'px'}`;
  /**
   * A string representing the height of the marker in pixels.
   * Example:
   *  * `{height: '10px'}`
   * @defaultValue
   * ```ts
   * '10px'
   * ```
   */
  height?: `${number}${'px'}`;
  // /**
  //  * If `true`, the {@link ConnectorMarkerDimensions.width | width} and {@link ConnectorMarkerDimensions.height | height}
  //  * will be multiplied by the thickness of the connector.
  //  * @defaultValue
  //  * ```ts
  //  * true
  //  * ```
  //  */
  // scaleWithStrokeWidth?: boolean;
};

/**
 * Represents an object containing any factory functions for creating new {@link WebchalkConnectorElement} instances.
 * To see all other shape factory functions, explore {@link ShapeFactoryFunctions}.
 * 
 * @see {@link ShapeFactoryFunctions}
 * 
 * @category Factory Functions
 */
export interface ShapeFactoryFunctions_Connector {
  /**
   * Factory function for creating a new {@link WebchalkConnectorElement}.
   * By default, the new connector will automatically be attached to the DOM.
   * @param pointA - A {@link ConnectorPointArg} representing the target for point A of the connector.
   * @param pointB - A {@link ConnectorPointArg} representing the target for point B of the connector.
   * @param config - A {@link DrawConnectorConfig} configuration object for defining the behavior, location, and some attributes of the connector.
   * @returns A new {@link WebchalkConnectorElement} instance.
   * 
   * @remarks
   * If `null` is provided for {@link pointA} or {@link pointB}, then the point will be empty and the connector will not be drawn.
   * Points can be added later using {@link WebchalkConnectorElement.setPoints}
   * 
   * @example
   * <!-- EX:S id="drawConnector.example" code-type="ts" -->
   * ```ts
   * const { drawConnector } = webchalk.shapes;
   * 
   * // SELECT ELEMENTS FROM THE SCREEN
   * const square = document.querySelector('.square');
   * const circle = document.querySelector('.circle');
   * 
   * // CREATE VARIOUS CONNECTORS
   * // Creates a connector and immediately displays it on the screen.
   * // It connects the center points of the two selected elements (presumably a square and circle).
   * const conn = drawConnector([square, '(center, middle)'], [circle, '(center, middle)']);
   * 
   * // Creates a connector that also gets added to the screen, but it doesn't point to anything.
   * const connEmpty = drawConnector(null, null);
   * // The endpoints can be set later using connEmpty.setPoints() or ConnectorEntrance().
   * connEmpty.setPoints({A: [square, '(center, bottom + 20px)'], B: [circle, '(20% + 30px, 50px)']});
   * 
   * // A configuration object can be used to configure the connector.
   * // For example, the default insertion location can be changed with the {domLocation:} option.
   * const connModified = drawConnector([square, '(center, top)'], [circle, '(center, top)'], {
   *   cssClasses: ['cool-styling', 'my-css-class', 'another-class'],
   *   domLocation: ['first-child', document.querySelector('.my-container')],
   *   autoRedrawEnabled: false, // prevents connector from following the two elements if they move
   * });
   * ```
   * <!-- EX:E id="drawConnector.example" -->
   */
  drawConnector(
    pointA: ConnectorPointArg | null,
    pointB: ConnectorPointArg | null,
    config?: Partial<DrawConnectorConfig>
  ): WebchalkConnectorElement;
}

/**
 * A tuple representing an endpoint for a {@link WebchalkConnectorElement}. Returned by {@link WebchalkConnectorElement.getPoints}
 *  * The first entry is the element that will be pointed at.
 *  * The second entry is a string ({@link MultiUnitOrderedPairString} or `"closest-circumference"`) representing the offset of the point with respect to the element.
 * 
 * @see {@link WebchalkConnectorElement.getPoints}
 * 
 * @category Subtypes
 */
export type ConnectorPoint = [element: DOMElement, placement: MultiUnitOrderedPairString | 'closest-circumference'];

/**
 * A tuple representing an endpoint for a {@link WebchalkConnectorElement}. Used in {@link ShapeFactoryFunctions.drawConnector}.
 *  * The first entry of the tuple is the element that will be pointed at.
 *  * The second entry of the tuple is a string ({@link MultiUnitOrderedPairString} or `"closest-circumference"`)
 * representing the offset of the point with respect to the element.
 * 
 * @see {@link ShapeFactoryFunctions.drawConnector}
 * 
 * @category Subtypes
 */
export type ConnectorPointArg = [element: Element | null | undefined, placement: MultiUnitOrderedPairString | 'closest-circumference'];

type ComputedConnectorPoint = {
  elem: DOMElement;
  placement: {x: ParsedMultiUnitPlacement, y: ParsedMultiUnitPlacement} | 'closest-circumference';
};

class ConnectorRefPointContainer {
  private static staticId: number = 0;

  readonly pathPointId: number;
  readonly rectElem: SVGRectElement;

  parentConnector?: WebchalkConnectorElement;

  getX() { return this.rectElem!.x.baseVal.value; }
  getY() { return this.rectElem!.y.baseVal.value; }

  setX(val: number) { this.rectElem!.x.baseVal.value = val; }
  setY(val: number) { this.rectElem!.y.baseVal.value = val; }

  get lengthwisePerc() { return Number(this.rectElem!.dataset.lengthwisePerc); }
  get lengthwisePx() { return Number(this.rectElem!.dataset.lengthwisePx); }
  get crosswisePx() { return Number(this.rectElem!.dataset.crosswisePx); }

  constructor(vals: {lengthwisePerc: number; lengthwisePx: number; crosswisePx: number;}) {
    this.pathPointId = ConnectorRefPointContainer.staticId++;

    const {lengthwisePerc, lengthwisePx, crosswisePx} = vals;

    this.rectElem = createElFromString(`
    <rect
        data-lengthwise-perc="${lengthwisePerc}"
        data-lengthwise-px="${lengthwisePx}"
        data-crosswise-px="${crosswisePx}"
        class="connector__ref-point"
        id="connector__ref-point--${this.pathPointId}"
      >
      </rect>
    `, {isSvg: true});

    // Forces connector to update whenever a ref point's bounding box is queried to prevent
    // stale bounding boxes (such as with jumped Motion()).
    const ogGetBoundingClientRect = this.rectElem.getBoundingClientRect.bind(this.rectElem);
    this.rectElem.getBoundingClientRect = (): DOMRect => {
      if (this.parentConnector?.autoRedrawEnabled) { this.parentConnector.redraw(); }
      return ogGetBoundingClientRect();
    }
  }

  updateCoords() {
    const pathElement = this.parentConnector!.pathElement;

    const totalLength = pathElement.getTotalLength();
    const lengthwiseDistance = totalLength * this.lengthwisePerc + this.lengthwisePx;
    const domPoint = pathElement.getPointAtLength(lengthwiseDistance);

    let deltaXCrosswise = 0;
    let deltaYCrosswise = 0;

    if (this.crosswisePx) {
      const perpUnitVector = computePerpendicularUnitVector(
        pathElement.getPointAtLength(lengthwiseDistance - 0.1),
        pathElement.getPointAtLength(lengthwiseDistance + 0.1),
      );
  
      deltaXCrosswise = perpUnitVector.x * this.crosswisePx;
      deltaYCrosswise = perpUnitVector.y * this.crosswisePx;
    }

    this.setX(domPoint.x + deltaXCrosswise);
    this.setY(domPoint.y + deltaYCrosswise);
  }

  remove() {
    this.rectElem!.remove();
    const selfIndex = this.parentConnector!.refPointContainers.findIndex(pathPoint => pathPoint.pathPointId === this.pathPointId);
    if (selfIndex !== -1) { this.parentConnector!.refPointContainers.splice(selfIndex, 1); }
  }
}

export class WebchalkConnectorElement extends HTMLElement {
  /**@internal*/ static addToCustomElementRegistry() { customElements.define('webchalk-connector', WebchalkConnectorElement); }
  private static staticId: number = 0;
  private static observedAttributes = ['tracking-disabled'];

  /** @see {@link ShapeFactoryFunctions.drawConnector} */
  static create<T extends Parameters<ShapeFactoryFunctions_Connector['drawConnector']>>(pointA: T[0], pointB: T[1], config: T[2] = {}): WebchalkConnectorElement {
    const newConnector = new WebchalkConnectorElement();
    newConnector.curve = config.curve;
    newConnector.offset = config.offset;
    newConnector.setPoints({A: pointA, B: pointB});

    // handle config
    const {
      autoRedrawEnabled = true,
      cssClasses,
      cssId,
      markers,
      domLocation = ['last-child', document.querySelector('.webchalk-assets-container')],
    } = config;

    newConnector.autoRedrawEnabled = autoRedrawEnabled;
    if (cssClasses) { newConnector.classList.add(...cssClasses); }
    if (cssId) { newConnector.id = cssId; }
    if (markers) { newConnector.setMarkers(markers); }

    // insert connector into DOM
    if (domLocation !== null) {
      const [insLocation, insRefPoint] = domLocation;
      if (!insRefPoint) { throw new CustomErrorClasses.InvalidElementError(`The DOM element used as an insertion reference point must not be null or undefined.`); }
      let where = '' as InsertPosition;

      switch(insLocation) {
        case "before": where = 'beforebegin'; break;
        case "after": where = 'afterend'; break;
        case "first-child": where = 'afterbegin'; break;
        case "last-child": where = 'beforeend'; break;
        default: throw new RangeError(`Invalid insertion location "${insLocation}". Must be "before", "first-child", "last-child", or "after".`);
      }

      insRefPoint.insertAdjacentElement(where, newConnector);
    }

    return newConnector;
  }

  private connectorId: number = 0;
  readonly markerIdPrefix: string;
  get usesMarkerA(): boolean {
    const attrVal = this.getAttribute('marker-a');
    return (attrVal !== null) && (attrVal !== 'false');
  }
  get usesMarkerB(): boolean {
    const attrVal = this.getAttribute('marker-b');
    return (attrVal !== null) && (attrVal !== 'false');
  }
  set usesMarkerA(usesMarkerA: boolean) {
    if (usesMarkerA) { this.setAttribute('marker-a', ''); }
    else { this.removeAttribute('marker-a'); }
  }
  set usesMarkerB(usesMarkerB: boolean) {
    if (usesMarkerB) { this.setAttribute('marker-b', ''); }
    else { this.removeAttribute('marker-b'); }
  }
  private mainPath: SVGPathElement;
  private markersPath: SVGPathElement;
  private maskPath: SVGPathElement;
  private gBody: SVGGElement;
  private mask: SVGMaskElement;
  get pathElement(): Readonly<SVGPathElement> { return this.mainPath; }

  private pointAComputed: ComputedConnectorPoint | null = null;
  private pointBComputed: ComputedConnectorPoint | null = null;
  private pointA: ConnectorPoint | null = null;
  private pointB: ConnectorPoint | null = null;
  private _pathLength = 0;
  get pathLength() { return this._pathLength; }
  private curve?: DrawConnectorConfig['curve'];
  private offset?: Exclude<MultiUnitPlacementY, CssYAlignment>;
  get autoRedrawEnabled(): boolean {
    const attrVal = this.getAttribute('tracking-disabled');
    return (attrVal === null) || attrVal !== 'false';
  };
  set autoRedrawEnabled(trackingEnabled: boolean) {
    if (trackingEnabled) { this.removeAttribute('tracking-disabled'); }
    else { this.setAttribute('tracking-disabled', ''); }
  }
  private haltContinuousUpdates = false;
  private continuousTrackingReqId: number = NaN;

  get pathCoords() {
    const coords = this.mainPath
      .getAttribute('d')!
      .match(/M (-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?) (?:(?:Q -?\d+(?:\.\d+)? -?\d+(?:\.\d+)?)|(?:L)) (-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/)!
    ;

    return {ax: Number(coords[1]), ay: Number(coords[2]), bx: Number(coords[3]), by: Number(coords[4])};
  }

  get pathCurve() {
    const coords = this.mainPath
      .getAttribute('d')!
      .match(/Q (-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/)!
    ;

    return {px: Number(coords[1]), py: Number(coords[2])};
  }

  /**@internal */
  refPointContainers: ConnectorRefPointContainer[] = [];

  get ax(): number { return this.pathCoords.ax; }
  get ay(): number { return this.pathCoords.ay; }
  get bx(): number { return this.pathCoords.bx; }
  get by(): number { return this.pathCoords.by; }
  
  constructor() {
    super();
    this.connectorId = WebchalkConnectorElement.staticId++;
    const shadow = this.attachShadow({mode: 'open'});
    shadow.adoptedStyleSheets = [hostStyleSheet, shadowStyleSheet];

    const markerIdPrefix = `markerArrow--${this.connectorId}`;
    this.markerIdPrefix = markerIdPrefix;
    const maskId = `mask--${this.connectorId}`;

    // FUTURE: In the future, https://github.com/w3c/csswg-drafts/issues/8361 could help prevent <svg> from contributing to overflow
    const htmlString = /*html*/`
      <style>
        .connector__path--markers-guide {
          marker-start: url(#${markerIdPrefix}-a--layer);
          marker-end: url(#${markerIdPrefix}-b--layer);
        }

        .connector__path--mask {
          marker-start: url(#${markerIdPrefix}-a--mask);
          marker-end: url(#${markerIdPrefix}-b--mask);
        }

        #${markerIdPrefix}-a--layer {
          opacity: var(--marker-a-opacity);
        }
        #${markerIdPrefix}-b--layer {
          opacity: var(--marker-b-opacity);
        }

        :host([marker-a]) marker[id^=${markerIdPrefix}-a] {
          display: revert;
        }
        :host([marker-b]) marker[id^=${markerIdPrefix}-b] {
          display: revert;
        }
      </style>

      <svg class="connector__svg">
        <g class="connector__g-body">
          <mask id="${maskId}" maskUnits="userSpaceOnUse">
            <g class="connector__mask-group">
              <marker id="${markerIdPrefix}-a--mask" class="connector__marker connector__marker--mask" part="marker marker-a" orient="auto-start-reverse"></marker>
              <marker id="${markerIdPrefix}-b--mask" class="connector__marker connector__marker--mask" part="marker marker-b" orient="auto"></marker>

              <path class="connector__path connector__path--mask" d="M 0 0 Q 0 0 0 0" />
            </g>
          </mask>

          <g class="connector__invisible-group">
            <path class="connector__path connector__path--markers-guide" d="M 0 0 Q 0 0 0 0" pathLength="1" />
          </g>

          <g mask="url(#${maskId})" class="connector__layer-group">
            <path class="connector__path connector__path--layer" d="M 0 0 Q 0 0 0 0" pathLength="1" />
          </g>

          <g class="connector__markers-group">
            <marker id="${markerIdPrefix}-a--layer" class="connector__marker" part="marker marker-a" orient="auto-start-reverse"></marker>
            <marker id="${markerIdPrefix}-b--layer" class="connector__marker" part="marker marker-b" orient="auto"></marker>
          </g>

          <g class="connector__ref-points-group">
          </g>
        </g>
      </svg>
    `;

    const template = document.createElement('template');
    template.innerHTML = htmlString;
    const element = template.content.cloneNode(true);
    shadow.append(element);
    
    this.gBody = shadow.querySelector('.connector__g-body') as SVGGElement;
    this.mainPath = this.gBody.querySelector('.connector__path--layer') as SVGPathElement;
    this.markersPath = this.gBody.querySelector('.connector__path--markers-guide') as SVGPathElement;
    this.maskPath = this.gBody.querySelector('.connector__path--mask') as SVGPathElement;
    this.mask = this.gBody.querySelector('mask') as SVGMaskElement;

    this.setMarkers({
      ...(this.usesMarkerA ? {A: {}} : {}),
      ...(this.usesMarkerB ? {B: {}} : {}),
    });
    this.checkInlinePoints();
  }

  private attributeChangedCallback(attrName: string, oldValue: string, newValue: string) {
    switch(attrName) {
      case 'tracking-disabled':
        if (newValue === null || newValue === 'false') {
          this.resumeAutoRedraw();
        }
        else {
          this.pauseAutoRedraw();
        }
        break;
    }
  }

  private connectedCallback() {
    if (this.autoRedrawEnabled) { this.resumeAutoRedraw(); }
    else { this.redraw(); }
  }

  private disconnectedCallback() {
    this.pauseAutoRedraw();
  }

  private setPathCoordinates(newCoords: {ax: number; ay: number; bx: number; by: number;}, curve?: DrawConnectorConfig['curve']) {
    const newD = this.computePathD(newCoords, curve);

    this.mainPath.setAttribute('d', newD);
    this.markersPath.setAttribute('d', newD);
    this.maskPath.setAttribute('d', newD);
  }

  private computePathD(newCoords: {ax: number; ay: number; bx: number; by: number;}, curve?: DrawConnectorConfig['curve']) {
    const { ax, ay, bx, by } = newCoords;

    if (!curve) {
      return `M ${ax} ${ay} Q ${ax} ${ay} ${bx} ${by}`;
    }
    else {
      const perpUnitVector = computePerpendicularUnitVector({x: ax, y: ay}, {x: bx, y: by});

      const {crosswise = '0%', lengthwise = '50%', mirrored} = curve;
      const {
        x: {percentage: lengthwiseScalar, pixels: lengthwiseOffset},
        y: {percentage: crosswiseScalar, pixels: crosswiseOffset}
       } = parseMultiUnitPlacement(`(${lengthwise}, ${crosswise})`);

      // compute curve anchor lengthwise displacement
      const lengthwiseX = ax + (
        this.pathLength === 0 
          ? 0 
          : lengthwiseScalar * (bx - ax) + lengthwiseOffset * Math.abs((bx - ax) / this.pathLength)
      );
      const lengthwiseY = ay + (
        this.pathLength === 0
          ? 0
          : lengthwiseScalar * (by - ay) + lengthwiseOffset * Math.abs((by - ay) / this.pathLength)
      );

      // compute and combine anchor crosswise displacement
      const qx = lengthwiseX + ((perpUnitVector.x * (this.pathLength * crosswiseScalar + crosswiseOffset))) * (mirrored ? -1 : 1);
      const qy = lengthwiseY + ((perpUnitVector.y * (this.pathLength * crosswiseScalar + crosswiseOffset))) * (mirrored ? -1 : 1);

      return `M ${ax} ${ay} Q ${qx} ${qy} ${bx} ${by}`;
    }
  }

  getBoundingClientRect() {
    if (this.autoRedrawEnabled) { this.redraw(); } // prevents stale bounding box
    return this.gBody.getBoundingClientRect();
  }

  /**
   * Creates and returns a new, invisible 1px {@link SVGRectElement} at the specified spot relative to the connector's path.
   * The resulting `<rect>` can be used to position other elements with respect to the connector
   * (such as with using `Motion()`).
   * @param placement - A {@link MultiUnitPathPlacement} string specifying the location of the desired point with respect to the connector path.
   * @returns An {@link SVGRectElement}.
   */
  createRefPoint(placement: MultiUnitPathPlacement): SVGRectElement {
    const {
      lengthwise: {percentage: lengthwisePerc, pixels: lengthwisePx},
      crosswise: {pixels: crosswisePx}
    } = parseMultiUnitPathPlacement(placement);

    const refPointContainer = new ConnectorRefPointContainer({ crosswisePx, lengthwisePerc, lengthwisePx });
    refPointContainer.parentConnector = this;
    
    this.shadowRoot!.querySelector('.connector__ref-points-group')?.appendChild(refPointContainer.rectElem);
    refPointContainer.updateCoords();

    this.refPointContainers.push(refPointContainer);

    return refPointContainer.rectElem;
  }

  /**
   * Checks to see if the connector was defined with attributes specifying what points to use and then applies them.
   */
  private checkInlinePoints() {
    const A = this.checkInlinePointsHelper('A');
    const B = this.checkInlinePointsHelper('B');
    if (A && B) {
      this.setPoints({A: A, B: B});
    }
  }

  private checkInlinePointsHelper(pointLetter: string): [Element, MultiUnitOrderedPairString] | null {
    const pointSpecifier = this.getAttribute(`point-${pointLetter.toLowerCase()}`);
    if (!pointSpecifier) { return null; }
    
    // example: ".first-block, (left, 20% + 30px)"
    const matchPointFormat = pointSpecifier.match(/(.+),\s*(\(.+\))/);
    if (!matchPointFormat) { throw new CustomErrorClasses.InvalidConnectorError(`Invalid point-${pointLetter.toLowerCase()} attribute value "${pointSpecifier}"`); }

    const [selector, ordPair] = matchPointFormat.slice(1) as [string, MultiUnitOrderedPairString];

    const targElem = document.querySelector(selector);
    if (!targElem) { throw new CustomErrorClasses.InvalidConnectorError(
      `The element searched for using the selector "${selector}" (based on the provided point-${pointLetter.toLowerCase()} attribute value "${pointSpecifier}") could not be found.`
    ); }

    return [targElem, ordPair];
  }

  /**
   * Sets or removes visual markers for the specified points of the connector using either {@link ConnectorMarkerDimensions}
   * to set a marker or `null` to remove a marker.
   * @param newMarkers - An object that indicates which points to edit. Unspecified points are not changed.
   */
  setMarkers(newMarkers: DrawConnectorConfig['markers']) {
    const {
      A, B
    } = newMarkers;

    if (A !== undefined) { this.setMarkersHelper(A, 'A'); }
    if (B !== undefined) { this.setMarkersHelper(B, 'B'); }
  }

  private setMarkersHelper(dimensions: ConnectorMarkerDimensions | null, letter: 'A' | 'B') {
    const uCase = letter.toUpperCase() as Uppercase<typeof letter>;
    const lCase = letter.toLowerCase() as Lowercase<typeof letter>;

    if (dimensions === null) {
      this[`usesMarker${uCase}`] = false;
      return;
    }

    const {
      width,
      height,
      // scaleWithStrokeWidth = true,
    } = dimensions;

    if (width) { this.setAttribute(`marker-${lCase}-width`, width); }
    if (height) { this.setAttribute(`marker-${lCase}-height`, height); }
    
    const markerWidth = Number.parseFloat(this.getAttribute(`marker-${lCase}-width`) ?? this.getAttribute('marker-width') ?? '10px');
    const markerHeight = Number.parseFloat(this.getAttribute(`marker-${lCase}-height`) ?? this.getAttribute('marker-height') ?? '10px');
    
    // create new marker for layer and mask
    const newMarkerStr = /*html*/`
      <marker
        class="connector__marker"
        id=""
        markerWidth="${markerWidth}" markerHeight="${markerHeight}"
        refX="${markerWidth}" refY="${markerHeight/2}" orient=${uCase === 'A' ? 'auto-start-reverse' : 'auto'}
        markerUnits="userSpaceOnUse"
        part="marker marker-${lCase}"
      >
        <path d="" />
      </marker>
    `;

    const oldMarkerEl = this.gBody.querySelector(`marker#${this.markerIdPrefix}-${lCase}--layer`) as SVGMarkerElement;
    oldMarkerEl.insertAdjacentHTML(
      'afterend',
      newMarkerStr
        .replace(/id=".*"/, `id="${this.markerIdPrefix}-${lCase}--layer"`)
        .replace(/path d=".*"/, `path d="M0,0 L0,${markerHeight} L${markerWidth},${markerHeight/2} L0,0"`)
    );
    oldMarkerEl.remove();
    
    const oldMarkerMaskEl = this.gBody.querySelector(`marker#${this.markerIdPrefix}-${lCase}--mask`) as SVGMarkerElement;
    oldMarkerMaskEl.insertAdjacentHTML(
      'afterend',
      newMarkerStr
        .replace(/id=".*"/, `id="${this.markerIdPrefix}-${lCase}--mask"`)
        .replace(/class="(.*)"/, `class="$1 connector__marker--mask"`)
        .replace(/path d=".*"/, `path d="M0,0 L0,${markerHeight} L${markerWidth},${markerHeight} L${markerWidth},0 L0,0"`)
    );
    oldMarkerMaskEl.remove();

    this[`usesMarker${uCase}`] = true;
  }

  /**
   * Removes the markers from the specified points of the connector.
   * This is equivalent to calling {@link WebchalkConnectorElement.setMarkers | setMarkers()}
   * and setting the specified markers to `null`.
   * @param points - A string indicating which points should have their markers removed.
   */
  removeMarkers(points: 'A' | 'B' | 'both') {
    switch(points) {
      case "A":
        this.setMarkers({A: null});
        break;
      case "B":
        this.setMarkers({B: null});
        break;
      case "both":
        this.setMarkers({A: null, B: null});
        break;
      default: throw new RangeError(`Invalid string value "${points}". Must specify "A", "B", or "both".`);
    }
  }

  /**
   * Returns an object containing the connector's points.
   * @returns An object containing each {@link ConnectorPoint} for the connector.
   */
  getPoints() {
    return {
      A: this.pointA ? [...this.pointA] as ConnectorPoint : null,
      B: this.pointB ? [...this.pointB] as ConnectorPoint : null
    }
  }

  /**
   * Sets or removes the specified points of the connector using either {@link ConnectorPointArg} to set a point or `null` to remove a point.
   * @param newPoints - An object that indicates which points to edit. Unspecified points are not changed.
   * @param options - An options object specifying additional configuration options.
   * @param options.updateNow - If `true`, the connector will visually update immediately after the new points are set.
   * @returns The now current points of the connector (result of {@link WebchalkConnectorElement.getPoints | getPoints()}).
   */
  setPoints(newPoints: {
    A?: ConnectorPointArg | null;
    B?: ConnectorPointArg | null;
  }, options: {
    /**
     * If `true`, the connector will visually update after the new points are set.
     * @defaultValue
     * ```ts
     * true
     * ```
    */
    updateNow?: boolean;
  } = {}) {
    const {A, B} = newPoints;

    // validate endpoints
    if (A && !(A[0] instanceof Element)) {
      throw new CustomErrorClasses.InvalidElementError(`Point A was specified, but the provided element (${A[0]}) is not a valid element.`);    
    }
    else if (A === null) {
      this.pointAComputed = this.pointA = null;
    }
    if (B && !(B[0] instanceof Element)) {
      throw new CustomErrorClasses.InvalidElementError(`Point B was specified, but the provided element (${B[0]}) is not a valid element.`);
    }
    else if (B === null) {
      this.pointBComputed = this.pointB = null;
    }

    if (A) {
      this.pointA = [...A] as [DOMElement, MultiUnitOrderedPairString]; // we already know A[0] must be a valid element by here
      this.pointAComputed = {elem: A[0] as DOMElement, placement: A[1] === 'closest-circumference' ? A[1] : {...parseMultiUnitPlacement(A[1])}};
    }
    if (B) {
      this.pointB = [...B] as [DOMElement, MultiUnitOrderedPairString];
      this.pointBComputed = {elem: B[0] as DOMElement, placement: B[1] === 'closest-circumference' ? B[1] : {...parseMultiUnitPlacement(B[1])}};
    }

    const {updateNow = true} = options;
    if (!updateNow) { this.pauseAutoRedraw(); }
    else {
      if (this.autoRedrawEnabled) { this.resumeAutoRedraw(); }
      else { this.redraw(); }
    }

    return this.getPoints();
  }

  /**
   * Sets the specified points of the connector to `null`. This is equivalent to calling {@link WebchalkConnectorElement.setPoints | setPoints()}
   * and setting the specified points to `null`.
   * @param points - A string indicating which points to remove.
   */
  removePoints(points: 'A' | 'B' | 'both') {
    switch(points) {
      case "A":
        this.setPoints({A: null});
        break;
      case "B":
        this.setPoints({B: null});
        break;
      case "both":
        this.setPoints({A: null, B: null});
        break;
      default: throw new RangeError(`Invalid string value "${points}". Must specify "A", "B", or "both".`);
    }
  }

  /**
   * Recomputes the positions of the connector's points and updates them accordingly.
   * @returns 
   */
  redraw = (): void => {
    const pointA = this.pointAComputed;
    const pointB = this.pointBComputed;
    if (!this.isConnected) {
      this.pauseAutoRedraw();
      return;
    }
    if (!pointA || !pointB || !pointA.elem.isConnected || !pointB.elem.isConnected) {
      this.setPathCoordinates({ax: 0, ay: 0, bx: 0, by: 0}, {});
      for (let i = 0; i < this.refPointContainers.length; ++i) {
        this.refPointContainers[i].updateCoords();
      }
      return;
    }

    // To properly place the endpoints, we need the positions of their bounding boxes.
    
    // Use offsetParent instead of direct parent to properly get nearest positioned ancestor.
    // If equal to <body> (which happens if there is no positioned ancestor), use <html> instead
    // to account for special case where <body> is pushed away from the top-left of the viewport.
    const offsetParent = this.offsetParent === document.querySelector('body') ? document.documentElement : this.offsetParent;

    // if offsetParent is null, then the connector or an ancestor is invisible (so no point in updating)
    if (!offsetParent) { return; }

    // The x and y coordinates of the path need to be with respect to the left top of document.
    // Thus, we must subtract the offsetParent element's current left and top from the total offset.
    // But because elements start in their parent's Content box (which excludes the border) instead of the Fill area,
    // (which includes the border), our element's left and top are offset by the offsetParent element's border width with
    // respect to the actual bounding box of the offsetParent. Therefore, we must subtract the offsetParent's border thicknesses as well.
    const {left: offsetParentLeft, top: offsetParentTop} = offsetParent.getBoundingClientRect();
    const connectorLeftOffset = -offsetParentLeft - Number.parseFloat(getComputedStyle(offsetParent).borderLeftWidth);
    const connectorTopOffset = -offsetParentTop - Number.parseFloat(getComputedStyle(offsetParent).borderTopWidth);

    // Get the bounding rectangles for A reference element and B reference element.
    // Elements are forcefully unhidden using override to allow access to bounding box.
    // The override class is appended without classList.add() so that multiple applications
    // of the class do not interfere with each other upon removal.
    const boundingRectA = getBoundingClientRectOfHidden(pointA.elem);
    const boundingRectB = getBoundingClientRectOfHidden(pointB.elem);

    // Change x and y coords of our <svg>'s nested <path> based on the bounding boxes of the A and B reference elements.
    let ax = NaN, bx = NaN, ay = NaN, by = NaN;

    const computeInterpolatedXY = (
      placement: {x: ParsedMultiUnitPlacement; y: ParsedMultiUnitPlacement;},
      boundingRect: DOMRect
    ): [x: number, y: number] => {
      
      const {left, right, top, bottom} = boundingRect;

      const {
        x: {percentage: xPercentage, pixels: xPixels},
        y: {percentage: yPercentage, pixels: yPixels}
      } = placement;
      const x = (1 - xPercentage) * left + (xPercentage) * right + xPixels + connectorLeftOffset;
      const y = (1 - yPercentage) * top + (yPercentage) * bottom + yPixels + connectorTopOffset;

      return [x, y];
    }

    if (typeof pointA.placement === 'object') {
      [ax, ay] = computeInterpolatedXY(pointA.placement, boundingRectA);
    }
    if (typeof pointB.placement === 'object') {
      [bx, by] = computeInterpolatedXY(pointB.placement, boundingRectB);
    }
    // If either of the points doesn't use parsed multi units, then at least one of them must be using the perimeter
    if (isNaN(ax) || isNaN(bx)) {
      const {width: aWidth, height: aHeight, left: aLeft, top: aTop} = boundingRectA;
      const {width: bWidth, height: bHeight, left: bLeft, top: bTop} = boundingRectB;

      const [aRefX, aRefY] = (isNaN(ax))
        ? [aWidth / 2 + aLeft, aHeight / 2 + aTop] // absolute midpoint
        : [ax, ay] // if available from standard interpolation
      ;
      const [bRefX, bRefY] = (typeof pointB.placement === 'string')
        ? [bWidth / 2 + bLeft, bHeight / 2 + bTop]
        : [bx, by]
      ;

      const unitVector = computeUnitVector({x: aRefX, y: aRefY}, {x: bRefX, y: bRefY});

      if (isNaN(ax)) {
        const aRadius = Math.max(aWidth, aHeight) / 2;
        ax = aRefX + aRadius * unitVector.x + connectorLeftOffset;
        ay = aRefY + aRadius * unitVector.y + connectorTopOffset;
      }

      if (isNaN(bx)) {
        const bRadius = Math.max(bWidth, bHeight) / 2;
        bx = bRefX - bRadius * unitVector.x + connectorLeftOffset;
        by = bRefY - bRadius * unitVector.y + connectorTopOffset;
      }
    }
    
    if (this.offset) {
      const perpUnitVector = computePerpendicularUnitVector({x: ax, y: ay}, {x: bx, y: by});
      const pathLength = Math.sqrt(Math.pow(bx - ax, 2) + Math.pow(by - ay, 2));

      const {
        y: {percentage: crosswiseScalar, pixels: crosswiseOffset}
      } = parseMultiUnitPlacement(`(0%, ${this.offset})`);
      
      ax += perpUnitVector.x * (pathLength * crosswiseScalar + crosswiseOffset) * (this.curve?.mirrored ? -1 : 1);
      bx += perpUnitVector.x * (pathLength * crosswiseScalar + crosswiseOffset) * (this.curve?.mirrored ? -1 : 1);
      ay += perpUnitVector.y * (pathLength * crosswiseScalar + crosswiseOffset) * (this.curve?.mirrored ? -1 : 1);
      by += perpUnitVector.y * (pathLength * crosswiseScalar + crosswiseOffset) * (this.curve?.mirrored ? -1 : 1);
    }

    let changedX = false;
    let changedY = false;
    const { ax: axOld, bx: bxOld, ay: ayOld, by: byOld } = this.pathCoords;
    if (!equalWithinTol(ax, axOld) || !equalWithinTol(bx, bxOld)) {
      changedX = true;
    }
    if (!equalWithinTol(ay, ayOld) || !equalWithinTol(by, byOld)) {
      changedY = true;
    }

    if (changedX || changedY) {
      // update path
      this._pathLength = Math.sqrt(Math.pow(bx - ax, 2) + Math.pow(by - ay, 2));
      this.setPathCoordinates({ax, ay, bx, by}, this.curve);
      for (let i = 0; i < this.refPointContainers.length; ++i) {
        this.refPointContainers[i].updateCoords();
      }

      // update mask bounds
      const buffer = ((Number(this.getAttribute('stroke-width')) || 1) / 2) + 10; // 10px padding
      const {px, py} = this.pathCurve;

      const minX = Math.min(ax, bx, px) - buffer;
      const maxX = Math.max(ax, bx, px) + buffer;
      this.mask.width.baseVal.valueAsString = `${maxX - minX}`;
      this.mask.x.baseVal.valueAsString = `${minX}`;

      const minY = Math.min(ay, by, py) - buffer;
      const maxY = Math.max(ay, by, py) + buffer;
      this.mask.height.baseVal.valueAsString = `${maxY - minY}`;
      this.mask.y.baseVal.valueAsString = `${minY}`;
    }
  }

  /**
   * Tells the connector to continuously call {@link WebchalkConnectorElement.redraw | redraw()} (meaning the points will automatically
   * update if the target elements change position).
   *  * This method is automatically called whenever the connector is reattached to the DOM.
   * 
   * @remarks
   * This is generally activated by default because it is useful for keeping connectors updated when elements change positions
   * on the screen. But for deliberate optimization, it can be completely disabled
   * by setting {@link WebchalkConnectorElement.autoRedrawEnabled | autoRedrawEnabled} to `false`.
   */
  resumeAutoRedraw(): void {
    if (!this.autoRedrawEnabled) {
      throw new CustomErrorClasses.InvalidConnectorError(`Cannot initiate automatic point tracking while {autoRedrawEnabled: false}.`);
    }
    if (!isNaN(this.continuousTrackingReqId)) { this.pauseAutoRedraw(); }
    this.haltContinuousUpdates = false;
    this.autoRedrawRAF();
  }

  private autoRedrawRAF = (): void => {
    if (this.haltContinuousUpdates) { return; }
    this.redraw();
    this.continuousTrackingReqId = window.requestAnimationFrame(this.autoRedrawRAF);
  }

  /**
   * Tells the connector to stop continuously calling {@link WebchalkConnectorElement.redraw | redraw()} (meaning the points will not
   * be updated even if the target elements change position).
   *  * This method is automatically called whenever the connector is removed from the DOM.
   * @returns 
   */
  pauseAutoRedraw(): void {
    if (isNaN(this.continuousTrackingReqId)) { return; }
    this.haltContinuousUpdates = true;
    window.cancelAnimationFrame(this.continuousTrackingReqId);
    this.continuousTrackingReqId = NaN;
  }
}
