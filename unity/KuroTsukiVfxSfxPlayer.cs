using System;
using System.Collections.Generic;
using UnityEngine;

namespace KuroTsukiPixel
{
    /// <summary>
    /// Drop-in Unity 2D helper for KuroTsuki Pixel 64x64 horizontal spritesheets + frame-synced Stereo 48kHz WAV SFX.
    /// Full 1,000 VFX + SFX Pack: https://trannhatthinh.itch.io/mega-1000-pixel-vfx-pack
    /// Free sampler (30 VFX, 10 SFX): https://trannhatthinh.itch.io/free-pixel-vfx-sfx-sampler
    /// </summary>
    [RequireComponent(typeof(SpriteRenderer))]
    public class KuroTsukiVfxSfxPlayer : MonoBehaviour
    {
        [Header("Pixel VFX Frames (64x64, Filter Mode = Point, Compression = None)")]
        public Sprite[] frames;
        [Range(1, 60)] public float fps = 15f;
        public bool loop = false;
        public bool destroyOnFinish = true;

        [Header("Frame-Synced Stereo 48kHz WAV SFX")]
        public AudioSource audioSource;
        public AudioClip[] elementalSfxVariants;
        [Range(0.92f, 1.08f)] public float pitchJitter = 0.03f;

        private SpriteRenderer _sr;
        private float _elapsed;
        private int _lastFrame = -1;
        private float _soundEndsAt;

        private void Awake()
        {
            _sr = GetComponent<SpriteRenderer>();
        }

        private void OnEnable()
        {
            Play();
        }

        public void Play(int variantIndex = -1)
        {
            _elapsed = 0f;
            _lastFrame = -1;
            _soundEndsAt = 0f;

            if (audioSource != null && elementalSfxVariants != null && elementalSfxVariants.Length > 0)
            {
                int idx = (variantIndex >= 0 && variantIndex < elementalSfxVariants.Length)
                    ? variantIndex
                    : UnityEngine.Random.Range(0, elementalSfxVariants.Length);
                AudioClip clip = elementalSfxVariants[idx];
                if (clip != null)
                {
                    audioSource.pitch = 1f + UnityEngine.Random.Range(-pitchJitter, pitchJitter);
                    audioSource.PlayOneShot(clip);
                    _soundEndsAt = Time.time + clip.length / audioSource.pitch;
                }
            }
        }

        private void Update()
        {
            if (frames == null || frames.Length == 0) return;
            _elapsed += Time.deltaTime;
            int idx = Mathf.FloorToInt(_elapsed * fps);
            if (loop)
            {
                idx %= frames.Length;
            }
            else if (idx >= frames.Length)
            {
                // Hide the sprite, but let the sound tail ring out before the object is destroyed.
                if (destroyOnFinish)
                {
                    _sr.enabled = false;
                    Destroy(gameObject, Mathf.Max(0f, _soundEndsAt - Time.time));
                }
                enabled = false;
                return;
            }

            if (idx != _lastFrame)
            {
                _sr.sprite = frames[idx];
                _lastFrame = idx;
            }
        }
    }
}
