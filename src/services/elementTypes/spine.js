import { Spine as BaseSpine } from 'pixi-spine';
import * as spineCore from '@pixi-spine/runtime-4.0';
import { getAssetsFromPixiCache } from '../loadAssets';

export class Spine extends BaseSpine {
  constructor(spineData) {
    // const spineData = options.spineData;

    super(spineData);
    this.animationPromises = new Map();
    // this.key = options.key;
    this._listeners = [];
    this.roundPixels = false;
    this.show = () => {
      //in construct.call we create _hide method so we need to override it here
      this.visible = true;
      this.lastTime = 0; //we do this in order next time we start scaleAnimation its delta time on update is calculated from now not from when last visible (so onComplete not be called at once because of big time delta)
    };
    // if (options.animation) {
    //   this.play(
    //     options.animation.name,
    //     options.animation.loop,
    //     options.animation.timeScale
    //   );
    // }
  }
  play(
    animationName,
    loop = false,
    timeScale = 1,
    trackPlace = 0,
    reverse = false
  ) {
    // this.clearAnimationData(trackPlace);
    this.lastTime = 0;
    if (this.state.hasAnimation(animationName)) {
      this.state.setAnimation(trackPlace, animationName, loop);
      this.state.tracks[trackPlace].timeScale = timeScale;
    }
  }
  isPlaying() {
    const animation = this.state.tracks[0];
    return !!(
      animation &&
      ((animation.timeScale > 0 &&
        animation.getAnimationTime() < animation.animationEnd) ||
        (animation.timeScale < 0 && animation.getAnimationTime() > 0))
    );
  }
  clearAnimationData(trackPlace) {
    if (this.animationPromises.has(trackPlace)) {
      const data = this.animationPromises.get(trackPlace);
      if (data.forceResolve) data.resolver();
      this.removeListener(data.event, data.listener, null, data.animationName);
      this.animationPromises.delete(trackPlace);
    }
  }
  accelerateCurrentAnimation(factor) {
    const animation = this.state.tracks[0];
    if (animation) {
      animation.timeScale *= factor;
    }
  }
  stop({ trackPlace, animationName } = {}) {
    if (trackPlace === undefined && animationName)
      trackPlace = this.state.tracks.findIndex(
        t => t && t.animation.name === animationName
      );
    if (trackPlace >= 0) {
      this.clearTrack(trackPlace);
      if (this.animationPromises.has(trackPlace)) {
        const data = this.animationPromises.get(trackPlace);
        if (data.forceResolve) data.resolver();
        this.animationPromises.delete(trackPlace);
      }
    } else {
      this.state.clearTracks();
      this.skeleton.setToSetupPose();
      this.animationPromises.forEach(data => {
        if (data.forceResolve) data.resolver();
      });
      this.animationPromises.clear();
    }
  }
  clearTrack(index) {
    this.state.clearTrack(index);
    // if(typeof index ==='number')this.state.tracks.splice(index,1);//pixi-spine place null in the index
  }
  stopAnimation(name) {
    const index = this.state.tracks.findIndex(
      t => t && t.animation.name === name
    );

    if (index > -1) {
      this.state.clearTrack(index);
      this.state.tracks.splice(index, 1); //pixi-spine place null in the index
    }
  }
  getCurrentAnimationName(trackPlace = 0) {
    return this.state.tracks[trackPlace]
      ? this.state.tracks[trackPlace].animation.name
      : '';
  }

  changeTexture(key) {
    if (this.key === key) return;
    this.key = key;
    this.removeChildren();
    const spineData = getAssetsFromPixiCache(key).spineData;
    this.spineData = spineData;
    this.skeleton = new spineCore.Skeleton(spineData);
    this.skeleton.updateWorldTransform();
    this.stateData = new spineCore.AnimationStateData(spineData);
    this.state = new spineCore.AnimationState(this.stateData);

    this.slotContainers = [];
    this.tempClipContainers = [];
    for (var i = 0, n = this.skeleton.slots.length; i < n; i++) {
      var slot = this.skeleton.slots[i];
      var attachment = slot.attachment;
      var slotContainer = this.newContainer();
      this.slotContainers.push(slotContainer);
      this.addChild(slotContainer);
      this.tempClipContainers.push(null);
      if (attachment instanceof spineCore.RegionAttachment) {
        var spriteName = attachment.region.name;
        var sprite = this.createSprite(slot, attachment, spriteName);
        slot.currentSprite = sprite;
        slot.currentSpriteName = spriteName;
        slotContainer.addChild(sprite);
      } else if (attachment instanceof spineCore.MeshAttachment) {
        var mesh = this.createMesh(slot, attachment);
        slot.currentMesh = mesh;
        slot.currentMeshName = attachment.name;
        slotContainer.addChild(mesh);
      } else if (attachment instanceof spineCore.ClippingAttachment) {
        this.createGraphics(slot, attachment);
        slotContainer.addChild(slot.clippingContainer);
        slotContainer.addChild(slot.currentGraphics);
      }
    }
  }

  getTrackByAnimationName(animationName) {
    return animationName
      ? this.state.tracks.find(a => a && a.animation.name === animationName)
      : null;
  }
  addListener(event, listener, context, once = false, animationName) {
    const isStandardEvent =
      ['start', 'complete', 'end', 'dispose', 'interrupted'].indexOf(event) >
      -1;
    let onceListener = once
      ? (...args) => {
          this.removeListener(event, listener, context, animationName);
          listener.call(context, ...args);
        }
      : listener;
    const f = isStandardEvent
      ? onceListener.bind(context)
      : (track, evt) => {
          if (evt.data.name === event) {
            onceListener.call(context, track, evt);
          }
        };
    const eventKey = isStandardEvent ? event : 'event';
    const l = {
      [eventKey]: f,
    };
    let track = this.getTrackByAnimationName(animationName);
    if (track) {
      if (track.listener) {
        track.listener[eventKey] = f;
      } else track.listener = l;
    } else this.state.addListener(l); //listener will be called for every scaleAnimation in tracks list
    this._listeners.push({ l, listener, context });
    return this.removeListener.bind(
      this,
      event,
      listener,
      context,
      animationName
    );
  }
  removeListener(event, listener, context, animationName) {
    const i = this._listeners.findIndex(
      a => a.listener === listener && a.context === context
    );
    if (i > -1) {
      const data = this._listeners.splice(i, 1)[0];
      if (animationName) {
        const track = this.getTrackByAnimationName(animationName);
        if (track && track.listener) {
          delete track.listener[event];
          if (Object.keys(track.listener).length === 0) track.listener = null;
        }
      }
      this.state.removeListener(data.l);
    }
  }
  clearListeners() {
    this._listeners.length = 0;
    this.state.clearListeners();
    this.state.tracks.forEach(t => {
      if (t) t.listener = null;
    });
  }
  callAllListenersAndStop() {
    this._listeners.forEach(a => a.listener.call(a.context));
    this.stop();
    this.clearListeners();
  }
  addChildToSlot(slotName, child, index = 0) {
    const p = this.getSlot(slotName);
    if (p) {
      (p.children[index] || p).addChild(child);
      return true;
    }
    return false;
  }
  removeChildFromSlot(slotName, child, index = 0) {
    const p = this.getSlot(slotName);
    if (p) {
      (p.children[index] || p).removeChild(child);
      return true;
    }
    return false;
  }
  getSlot(slotName) {
    const index = this.spineData.slots.findIndex(
      slotData => slotData.name === slotName
    );
    return this.children[index];
  }
  getBlankImageOfSlot(slotName) {
    const slot = this.getSlot(slotName);
    return slot ? (slot.children[0] ? slot.children[0] : slot) : null;
  }
  goToAnimationEnd(name) {
    const track = this.getTrackByAnimationName(name);
    if (track) {
      track.trackTime = track.animationEnd;
    }
  }
}
