// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AiAssistantShowcase, {
  AI_ASSISTANT_VIDEO_SRC,
} from '../src/components/AiAssistantShowcase';
import HeroProductWindow, {
  HERO_DEMO_VIDEO_SRC,
} from '../src/components/HeroProductWindow';
import ProductVisuals, {
  TIME_POINTS_VIDEO_SRC,
} from '../src/components/ProductVisuals';
import EnvironmentsClickToPr, {
  VSCODE_ENV_VIDEO_SRC,
} from '../src/components/vscode/EnvironmentsClickToPr';
import VsCodeCinemaShowcase, {
  VSCODE_EXTENSION_VIDEO_SRC,
} from '../src/components/vscode/VsCodeCinemaShowcase';
import { VideoLightboxProvider } from '../src/components/video/VideoLightboxProvider';
import {
  VideoExpandIcon,
  VideoPauseIcon,
  VideoPlayIcon,
  useExpandableVideo,
} from '../src/components/video/useExpandableVideo';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function stubMatchMedia(reducedMotion: boolean): void {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: reducedMotion && query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

interface HarnessProps {
  readonly src?: string;
  readonly poster?: string;
  readonly title?: string;
  readonly onSyncTime?: (currentTime: number) => void;
}

function ExpandableVideoHarness({
  src = '/assets/video/hero-demo.webm',
  poster = '/assets/video/hero-demo-poster.png',
  title = 'Harness Walkthrough',
  onSyncTime,
}: HarnessProps) {
  const {
    videoRef,
    expandTriggerRef,
    isPlaying,
    prefersReducedMotion,
    handleTogglePlayback,
    handleOpenLightbox,
    handleMediaClick,
  } = useExpandableVideo({
    src,
    poster,
    title,
    ariaLabel: 'Harness demo video',
    onSyncTime,
  });

  return (
    <div className="harness-media video-expandable-media" onClick={handleMediaClick}>
      <video
        ref={videoRef}
        className="harness-video"
        autoPlay={!prefersReducedMotion}
        muted
        loop
        playsInline
        poster={poster}
        width={1200}
        height={750}
        aria-label="Harness demo video"
      >
        <source src={src} type="video/webm" />
      </video>
      <button
        ref={expandTriggerRef}
        type="button"
        className="video-expand-trigger"
        onClick={handleOpenLightbox}
        aria-label="Expand harness video"
      >
        <VideoExpandIcon size={12} />
        <span>Expand</span>
      </button>
      <button
        type="button"
        className="hero-product-playback-btn"
        onClick={handleTogglePlayback}
        aria-label={isPlaying ? 'Pause harness video' : 'Play harness video'}
        aria-pressed={!isPlaying}
      >
        {isPlaying ? <VideoPauseIcon size={12} /> : <VideoPlayIcon size={12} />}
        <span>{isPlaying ? 'Pause' : 'Play'}</span>
      </button>
    </div>
  );
}

describe('VideoLightbox & expandable video players', () => {
  let container: HTMLDivElement;
  let root: Root;
  let playSpy: ReturnType<typeof vi.fn>;
  let pauseSpy: ReturnType<typeof vi.fn>;
  let requestFullscreenSpy: ReturnType<typeof vi.fn>;
  let originalPlay: typeof HTMLMediaElement.prototype.play;
  let originalPause: typeof HTMLMediaElement.prototype.pause;
  let originalGetContext: typeof HTMLCanvasElement.prototype.getContext;
  let originalRequestFullscreen: PropertyDescriptor | undefined;

  beforeEach(() => {
    stubMatchMedia(false);
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';

    originalPlay = HTMLMediaElement.prototype.play;
    originalPause = HTMLMediaElement.prototype.pause;
    originalGetContext = HTMLCanvasElement.prototype.getContext;
    originalRequestFullscreen = Object.getOwnPropertyDescriptor(
      Element.prototype,
      'requestFullscreen',
    );

    playSpy = vi.fn().mockResolvedValue(undefined);
    pauseSpy = vi.fn();
    requestFullscreenSpy = vi.fn().mockResolvedValue(undefined);

    HTMLMediaElement.prototype.play = playSpy as unknown as typeof HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.pause = pauseSpy as unknown as typeof HTMLMediaElement.prototype.pause;
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => null,
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(Element.prototype, 'requestFullscreen', {
      configurable: true,
      writable: true,
      value: requestFullscreenSpy,
    });
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    vi.unstubAllGlobals();
    HTMLMediaElement.prototype.play = originalPlay;
    HTMLMediaElement.prototype.pause = originalPause;
    HTMLCanvasElement.prototype.getContext = originalGetContext;
    if (originalRequestFullscreen) {
      Object.defineProperty(Element.prototype, 'requestFullscreen', originalRequestFullscreen);
    } else {
      Reflect.deleteProperty(Element.prototype, 'requestFullscreen');
    }
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  });

  function renderInProvider(element: ReactElement): void {
    act(() => {
      root.render(<VideoLightboxProvider>{element}</VideoLightboxProvider>);
    });
  }

  function getDialog(): HTMLDivElement | null {
    return document.body.querySelector<HTMLDivElement>('.video-lightbox__dialog[role="dialog"]');
  }

  function getBackdrop(): HTMLDivElement | null {
    return document.body.querySelector<HTMLDivElement>('.video-lightbox');
  }

  function getLightboxVideo(): HTMLVideoElement | null {
    return document.body.querySelector<HTMLVideoElement>('video.video-lightbox__video');
  }

  function getLightboxCloseBtn(): HTMLButtonElement | null {
    return document.body.querySelector<HTMLButtonElement>('button.video-lightbox__close');
  }

  function getLightboxPlaybackBtn(): HTMLButtonElement | null {
    return document.body.querySelector<HTMLButtonElement>('button.video-lightbox__playback-btn');
  }

  describe('Core VideoLightboxProvider, VideoLightbox & useExpandableVideo', () => {
    it('provides a safe no-op default when rendered without VideoLightboxProvider', () => {
      act(() => {
        root.render(<ExpandableVideoHarness />);
      });

      const video = container.querySelector<HTMLVideoElement>('video.harness-video')!;
      expect(() => {
        act(() => {
          video.click();
        });
      }).not.toThrow();

      expect(getDialog()).toBeNull();
    });

    it('portals dialog into document.body with ARIA attributes, initial focus, body scroll lock, and zero inline styles', () => {
      document.body.style.overflow = 'auto';
      renderInProvider(<ExpandableVideoHarness title="Expanded Product Demo" />);

      const trigger = container.querySelector<HTMLButtonElement>('button.video-expand-trigger')!;
      act(() => {
        trigger.click();
      });

      const backdrop = getBackdrop();
      const dialog = getDialog();
      expect(backdrop).not.toBeNull();
      expect(dialog).not.toBeNull();

      // Portaled to document.body, outside mount container
      expect(container.querySelector('[role="dialog"]')).toBeNull();
      expect(document.body.contains(dialog)).toBe(true);

      // ARIA contract
      expect(dialog?.getAttribute('aria-modal')).toBe('true');
      expect(dialog?.getAttribute('aria-labelledby')).toBe('video-lightbox-title');
      expect(document.getElementById('video-lightbox-title')?.textContent).toBe(
        'Expanded Product Demo',
      );

      // Initial focus on close button
      const closeBtn = getLightboxCloseBtn()!;
      expect(closeBtn.getAttribute('aria-label')).toBe('Close expanded video');
      expect(document.activeElement).toBe(closeBtn);

      // No Fullscreen API calls
      expect(requestFullscreenSpy).not.toHaveBeenCalled();

      // Body scroll locked while open
      expect(document.body.style.overflow).toBe('hidden');

      // Zero inline style attributes inside lightbox or source container
      expect(backdrop?.hasAttribute('style')).toBe(false);
      expect(backdrop?.querySelectorAll('[style]').length).toBe(0);
      expect(container.querySelectorAll('[style]').length).toBe(0);

      // Closing via close button restores scroll and returns focus to trigger
      act(() => {
        closeBtn.click();
      });
      expect(getDialog()).toBeNull();
      expect(document.body.style.overflow).toBe('auto');
      expect(document.activeElement).toBe(trigger);
    });

    it('preserves bidirectional currentTime and play/pause state across open and close', () => {
      const onSyncTime = vi.fn();
      renderInProvider(<ExpandableVideoHarness onSyncTime={onSyncTime} />);

      const sourceVideo = container.querySelector<HTMLVideoElement>('video.harness-video')!;
      const sourcePlaybackBtn = container.querySelector<HTMLButtonElement>(
        'button.hero-product-playback-btn',
      )!;
      sourceVideo.currentTime = 12.5;
      playSpy.mockClear();
      pauseSpy.mockClear();

      // Open while playing
      act(() => {
        sourceVideo.click();
      });

      // Source video paused on open, lightbox starts at 12.5 and plays
      expect(pauseSpy).toHaveBeenCalledTimes(1);
      const lightboxVideo = getLightboxVideo()!;
      expect(lightboxVideo.currentTime).toBeCloseTo(12.5, 2);
      expect(playSpy).toHaveBeenCalledTimes(1);

      const lightboxPlaybackBtn = getLightboxPlaybackBtn()!;
      expect(lightboxPlaybackBtn.getAttribute('aria-pressed')).toBe('false');
      expect(lightboxPlaybackBtn.getAttribute('aria-label')).toBe('Pause expanded video');

      // Simulate browser resetting currentTime before loadedmetadata
      lightboxVideo.currentTime = 0;
      act(() => {
        lightboxVideo.dispatchEvent(new Event('loadedmetadata'));
      });
      expect(lightboxVideo.currentTime).toBeCloseTo(12.5, 2);

      // Advance time and pause inside lightbox
      lightboxVideo.currentTime = 24.25;
      act(() => {
        lightboxPlaybackBtn.click();
      });
      expect(lightboxPlaybackBtn.getAttribute('aria-pressed')).toBe('true');
      expect(lightboxPlaybackBtn.getAttribute('aria-label')).toBe('Play expanded video');

      // Close and verify state synced back to embedded player (paused at 24.25)
      act(() => {
        getLightboxCloseBtn()!.click();
      });
      expect(sourceVideo.currentTime).toBeCloseTo(24.25, 2);
      expect(onSyncTime).toHaveBeenCalledWith(24.25);
      expect(sourcePlaybackBtn.getAttribute('aria-pressed')).toBe('true');

      // Re-open while paused, resume playback inside lightbox, advance to 31.0, and close
      playSpy.mockClear();
      act(() => {
        sourceVideo.click();
      });
      const secondLightboxVideo = getLightboxVideo()!;
      const secondPlaybackBtn = getLightboxPlaybackBtn()!;
      expect(secondLightboxVideo.currentTime).toBeCloseTo(24.25, 2);
      expect(secondPlaybackBtn.getAttribute('aria-pressed')).toBe('true');
      expect(playSpy).not.toHaveBeenCalled();

      act(() => {
        secondPlaybackBtn.click();
      });
      secondLightboxVideo.currentTime = 31.0;

      act(() => {
        getLightboxCloseBtn()!.click();
      });
      expect(sourceVideo.currentTime).toBeCloseTo(31.0, 2);
      expect(sourcePlaybackBtn.getAttribute('aria-pressed')).toBe('false');
      expect(playSpy).toHaveBeenCalled();
    });

    it('closes on Escape and on direct backdrop mousedown+click, but ignores drags starting inside dialog', () => {
      renderInProvider(<ExpandableVideoHarness />);

      const trigger = container.querySelector<HTMLButtonElement>('button.video-expand-trigger')!;
      act(() => {
        trigger.click();
      });

      const dialog = getDialog()!;
      const backdrop = getBackdrop()!;

      // Drag starting inside dialog and releasing on backdrop must NOT close
      act(() => {
        dialog.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      });
      expect(getDialog()).not.toBeNull();

      // Direct mousedown + click on backdrop closes and returns focus
      act(() => {
        backdrop.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      });
      expect(getDialog()).toBeNull();
      expect(document.activeElement).toBe(trigger);

      // Re-open and close with Escape
      act(() => {
        trigger.click();
      });
      expect(getDialog()).not.toBeNull();
      act(() => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      });
      expect(getDialog()).toBeNull();
      expect(document.activeElement).toBe(trigger);
    });

    it('traps Tab and Shift+Tab focus inside the lightbox dialog', () => {
      renderInProvider(<ExpandableVideoHarness />);

      const trigger = container.querySelector<HTMLButtonElement>('button.video-expand-trigger')!;
      act(() => {
        trigger.click();
      });

      const playbackBtn = getLightboxPlaybackBtn()!;
      const closeBtn = getLightboxCloseBtn()!;

      // Initial focus is on closeBtn (last focusable in header)
      expect(document.activeElement).toBe(closeBtn);

      // Tab from last focusable wraps to first focusable (playbackBtn)
      act(() => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
      });
      expect(document.activeElement).toBe(playbackBtn);

      // Shift+Tab from first focusable wraps back to last focusable (closeBtn)
      act(() => {
        document.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }),
        );
      });
      expect(document.activeElement).toBe(closeBtn);
    });

    it('respects prefers-reduced-motion: reduce by keeping video paused on mount and lightbox open', () => {
      stubMatchMedia(true);
      renderInProvider(<ExpandableVideoHarness />);

      const sourceVideo = container.querySelector<HTMLVideoElement>('video.harness-video')!;
      const sourcePlaybackBtn = container.querySelector<HTMLButtonElement>(
        'button.hero-product-playback-btn',
      )!;
      expect(sourceVideo.autoplay).toBe(false);
      expect(sourcePlaybackBtn.getAttribute('aria-pressed')).toBe('true');

      playSpy.mockClear();
      act(() => {
        sourceVideo.click();
      });

      const lightboxPlaybackBtn = getLightboxPlaybackBtn()!;
      expect(lightboxPlaybackBtn.getAttribute('aria-pressed')).toBe('true');
      expect(playSpy).not.toHaveBeenCalled();
    });

    it('defines responsive viewport containment, zoom-in cursor, and reduced-motion rules in video-lightbox.css without Fullscreen API usage', () => {
      const css = readFileSync(
        resolve(__dirname, '../src/styles/video-lightbox.css'),
        'utf8',
      );
      expect(css).toContain('cursor: zoom-in');
      expect(css).toContain('position: fixed');
      expect(css).toContain('object-fit: contain');
      expect(css).toContain(".video-lightbox__video[data-aspect='16-9']");
      expect(css).toContain('aspect-ratio: 16 / 9');
      expect(css).toContain('@media (max-width: 640px)');
      expect(css).toContain('@media (prefers-reduced-motion: reduce)');
      expect(css).toContain('animation: none');

      for (const file of [
        '../src/components/video/VideoLightbox.tsx',
        '../src/components/video/VideoLightboxProvider.tsx',
        '../src/components/video/useExpandableVideo.ts',
      ]) {
        const source = readFileSync(resolve(__dirname, file), 'utf8');
        expect(source).not.toMatch(/requestFullscreen|webkitEnterFullscreen/);
      }
    });
  });

  describe('Integration: all 5 landing-page video players', () => {
    const players = [
      {
        name: 'HeroProductWindow',
        render: () => <HeroProductWindow />,
        mediaSelector: '.hero-product-media',
        videoSelector: 'video.hero-product-video',
        expectedSrc: HERO_DEMO_VIDEO_SRC,
        expectedType: 'video/webm',
        expectedAspect: '16-10',
        expectedPreload: 'metadata',
      },
      {
        name: 'AiAssistantShowcase',
        render: () => <AiAssistantShowcase />,
        mediaSelector: '.assistant-video-media',
        videoSelector: 'video.assistant-video',
        expectedSrc: AI_ASSISTANT_VIDEO_SRC,
        expectedType: 'video/webm',
        expectedAspect: '16-10',
        expectedPreload: 'none',
      },
      {
        name: 'VsCodeCinemaShowcase',
        render: () => <VsCodeCinemaShowcase />,
        mediaSelector: '.vscode-cinema-media',
        videoSelector: 'video.vscode-cinema-video',
        expectedSrc: VSCODE_EXTENSION_VIDEO_SRC,
        expectedType: 'video/webm',
        expectedAspect: '16-10',
        expectedPreload: 'none',
      },
      {
        name: 'EnvironmentsClickToPr',
        render: () => <EnvironmentsClickToPr />,
        mediaSelector: '.vscode-env-media',
        videoSelector: 'video.vscode-env-video',
        expectedSrc: VSCODE_ENV_VIDEO_SRC,
        expectedType: 'video/mp4',
        expectedAspect: '16-9',
        expectedPreload: 'none',
      },
      {
        name: 'ProductVisuals (Config Checkpoints)',
        render: () => <ProductVisuals />,
        mediaSelector: '.telemetry-checkpoints-media',
        videoSelector: 'video.telemetry-checkpoints-video',
        expectedSrc: TIME_POINTS_VIDEO_SRC,
        expectedType: 'video/webm',
        expectedAspect: '16-10',
        expectedPreload: 'none',
      },
    ] as const;

    it.each(players)(
      'opens in-page lightbox with matching data-aspect, preload, playback continuity, and no Play/Pause collisions for $name',
      ({
        render,
        mediaSelector,
        videoSelector,
        expectedSrc,
        expectedType,
        expectedAspect,
        expectedPreload,
      }) => {
        renderInProvider(render());

        const media = container.querySelector<HTMLElement>(mediaSelector);
        expect(media).not.toBeNull();
        expect(media?.classList.contains('video-expandable-media')).toBe(true);

        const video = media?.querySelector<HTMLVideoElement>(videoSelector);
        const expandBtn = media?.querySelector<HTMLButtonElement>('button.video-expand-trigger');
        const playbackBtn = media?.querySelector<HTMLButtonElement>(
          'button.hero-product-playback-btn',
        );

        expect(video).not.toBeNull();
        expect(video?.getAttribute('preload')).toBe(expectedPreload);
        expect(expandBtn).not.toBeNull();
        expect(expandBtn?.getAttribute('aria-label')?.trim().length).toBeGreaterThan(0);
        expect(playbackBtn).not.toBeNull();
        expect(container.querySelectorAll('[style]').length).toBe(0);

        // Clicking Play/Pause toggles playback and does NOT open lightbox
        act(() => {
          playbackBtn!.click();
        });
        expect(getDialog()).toBeNull();
        expect(playbackBtn!.getAttribute('aria-pressed')).toBe('true');

        // Toggle back to playing and seek to 6.5s
        act(() => {
          playbackBtn!.click();
        });
        expect(playbackBtn!.getAttribute('aria-pressed')).toBe('false');
        video!.currentTime = 6.5;

        // Clicking video opens portaled lightbox with matching source, data-aspect, and currentTime
        act(() => {
          video!.click();
        });

        const dialog = getDialog();
        const lightboxVideo = getLightboxVideo();
        expect(dialog).not.toBeNull();
        expect(requestFullscreenSpy).not.toHaveBeenCalled();
        expect(document.body.style.overflow).toBe('hidden');
        expect(lightboxVideo?.getAttribute('data-aspect')).toBe(expectedAspect);
        expect(lightboxVideo?.querySelector('source')?.getAttribute('src')).toBe(expectedSrc);
        expect(lightboxVideo?.querySelector('source')?.getAttribute('type')).toBe(expectedType);
        expect(lightboxVideo?.currentTime).toBeCloseTo(6.5, 2);
        expect(getBackdrop()?.querySelectorAll('[style]').length).toBe(0);

        // Advance time in lightbox and close via Escape
        lightboxVideo!.currentTime = 14.2;
        act(() => {
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        });

        expect(getDialog()).toBeNull();
        expect(document.body.style.overflow).toBe('');
        expect(video!.currentTime).toBeCloseTo(14.2, 2);
        expect(document.activeElement).toBe(expandBtn);

        // Clicking the dedicated expand trigger button also opens the lightbox
        act(() => {
          expandBtn!.click();
        });
        expect(getDialog()).not.toBeNull();
        act(() => {
          getLightboxCloseBtn()!.click();
        });
        expect(getDialog()).toBeNull();
        expect(document.activeElement).toBe(expandBtn);
      },
    );

    it('keeps VsCodeCinemaShowcase chapter buttons isolated from lightbox and syncs activeChapter on close', () => {
      renderInProvider(<VsCodeCinemaShowcase />);

      const video = container.querySelector<HTMLVideoElement>('video.vscode-cinema-video')!;
      const chapters = Array.from(
        container.querySelectorAll<HTMLButtonElement>('button.vscode-chapter-btn'),
      );
      expect(chapters).toHaveLength(4);

      // Clicking chapter 2 seeks video to 5s and does NOT open lightbox
      act(() => {
        chapters[1]!.click();
      });
      expect(getDialog()).toBeNull();
      expect(video.currentTime).toBeCloseTo(5, 2);
      expect(chapters[1]!.getAttribute('data-active')).toBe('true');
      expect(chapters[1]!.getAttribute('aria-pressed')).toBe('true');

      // Open lightbox, advance time into chapter 4 (startSec: 15), and close
      act(() => {
        video.click();
      });
      const lightboxVideo = getLightboxVideo()!;
      expect(lightboxVideo.currentTime).toBeCloseTo(5, 2);
      lightboxVideo.currentTime = 16.4;

      act(() => {
        getLightboxCloseBtn()!.click();
      });

      expect(getDialog()).toBeNull();
      expect(video.currentTime).toBeCloseTo(16.4, 2);
      expect(chapters[3]!.getAttribute('data-active')).toBe('true');
      expect(chapters[3]!.getAttribute('aria-pressed')).toBe('true');
      expect(chapters[1]!.getAttribute('data-active')).toBe('false');
    });

    it('keeps HeroProductWindow paused when prefers-reduced-motion: reduce is active', () => {
      stubMatchMedia(true);
      renderInProvider(<HeroProductWindow />);

      const video = container.querySelector<HTMLVideoElement>('video.hero-product-video')!;
      const playbackBtn = container.querySelector<HTMLButtonElement>(
        'button.hero-product-playback-btn',
      )!;
      expect(video.autoplay).toBe(false);
      expect(playbackBtn.getAttribute('aria-pressed')).toBe('true');

      playSpy.mockClear();
      act(() => {
        video.click();
      });

      expect(getDialog()).not.toBeNull();
      expect(getLightboxPlaybackBtn()?.getAttribute('aria-pressed')).toBe('true');
      expect(playSpy).not.toHaveBeenCalled();
    });
  });

  describe('IntersectionObserver viewport preload & playback optimization', () => {
    interface MockIntersectionController {
      readonly options: IntersectionObserverInit | undefined;
      readonly observed: Element[];
      readonly disconnect: ReturnType<typeof vi.fn>;
      trigger: (isIntersecting: boolean) => void;
    }

    function stubIntersectionObserver(): MockIntersectionController[] {
      const controllers: MockIntersectionController[] = [];

      class MockIntersectionObserver implements IntersectionObserver {
        readonly root: Element | Document | null = null;
        readonly rootMargin: string;
        readonly thresholds: ReadonlyArray<number> = [0];
        private readonly callback: IntersectionObserverCallback;
        private readonly controller: MockIntersectionController;

        constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
          this.callback = callback;
          this.rootMargin = options?.rootMargin ?? '0px';
          const observed: Element[] = [];
          const disconnect = vi.fn();
          this.controller = {
            options,
            observed,
            disconnect,
            trigger: (isIntersecting: boolean) => {
              const target = observed[0] ?? document.createElement('video');
              this.callback(
                [
                  {
                    isIntersecting,
                    target,
                    boundingClientRect: target.getBoundingClientRect(),
                    intersectionRatio: isIntersecting ? 1 : 0,
                    intersectionRect: target.getBoundingClientRect(),
                    rootBounds: null,
                    time: Date.now(),
                  } as IntersectionObserverEntry,
                ],
                this,
              );
            },
          };
          controllers.push(this.controller);
        }

        observe(target: Element): void {
          this.controller.observed.push(target);
        }

        unobserve(): void {}

        disconnect(): void {
          this.controller.disconnect();
        }

        takeRecords(): IntersectionObserverEntry[] {
          return [];
        }
      }

      vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
      return controllers;
    }

    it('promotes preload from none to metadata on intersection, pauses off-screen, and resumes on return', () => {
      const controllers = stubIntersectionObserver();
      renderInProvider(<EnvironmentsClickToPr />);

      const video = container.querySelector<HTMLVideoElement>('video.vscode-env-video')!;
      const playbackBtn = container.querySelector<HTMLButtonElement>(
        'button.hero-product-playback-btn',
      )!;

      expect(controllers).toHaveLength(1);
      expect(controllers[0]!.options?.rootMargin).toBe('250px 0px');
      expect(controllers[0]!.observed).toContain(video);
      expect(video.getAttribute('preload')).toBe('none');

      // Leaving viewport pauses playback
      pauseSpy.mockClear();
      act(() => {
        controllers[0]!.trigger(false);
      });
      expect(pauseSpy).toHaveBeenCalledTimes(1);
      expect(playbackBtn.getAttribute('aria-pressed')).toBe('true');

      // Returning to viewport switches preload to metadata and resumes playback
      playSpy.mockClear();
      act(() => {
        controllers[0]!.trigger(true);
      });
      expect(video.getAttribute('preload')).toBe('metadata');
      expect(playSpy).toHaveBeenCalledTimes(1);
      expect(playbackBtn.getAttribute('aria-pressed')).toBe('false');
    });

    it('does not override a manual user pause when scrolling out and back into the viewport', () => {
      const controllers = stubIntersectionObserver();
      renderInProvider(<AiAssistantShowcase />);

      const playbackBtn = container.querySelector<HTMLButtonElement>(
        'button.hero-product-playback-btn',
      )!;

      // User manually pauses the video
      act(() => {
        playbackBtn.click();
      });
      expect(playbackBtn.getAttribute('aria-pressed')).toBe('true');

      playSpy.mockClear();
      act(() => {
        controllers[0]!.trigger(false);
      });
      act(() => {
        controllers[0]!.trigger(true);
      });

      expect(playSpy).not.toHaveBeenCalled();
      expect(playbackBtn.getAttribute('aria-pressed')).toBe('true');
    });

    it('keeps video paused on viewport intersection when prefers-reduced-motion: reduce is active', () => {
      stubMatchMedia(true);
      const controllers = stubIntersectionObserver();
      renderInProvider(<ProductVisuals />);

      const video = container.querySelector<HTMLVideoElement>('video.telemetry-checkpoints-video')!;
      const playbackBtn = container.querySelector<HTMLButtonElement>(
        'button.hero-product-playback-btn',
      )!;

      expect(video.getAttribute('preload')).toBe('none');
      expect(playbackBtn.getAttribute('aria-pressed')).toBe('true');

      playSpy.mockClear();
      act(() => {
        controllers[0]!.trigger(true);
      });

      expect(video.getAttribute('preload')).toBe('metadata');
      expect(playSpy).not.toHaveBeenCalled();
      expect(playbackBtn.getAttribute('aria-pressed')).toBe('true');
    });
  });
});
