/*
   Modular Audio & Gallery Script
   Handles Audio Memories and Photo Gallery interactions
*/

(function () {
    let audioLoaded = false;
    let galleryLoaded = false;
    let dreamsLoaded = false;

    // Listen for tab changes
    window.addEventListener('tabChanged', (e) => {
        const tab = e.detail.tab;
        if (tab === 'audio-memories' && !audioLoaded) loadAudioMemories();
        if (tab === 'gallery' && !galleryLoaded) loadGallery();
        if (tab === 'dreams' && !dreamsLoaded) loadDreams();
    });

    // 1. Load Audio Memories
    async function loadAudioMemories() {
        const container = document.getElementById('audio-memories-panel-content');
        if (!container) return;

        const grid = document.createElement('div');
        grid.className = 'audio-grid';
        container.appendChild(grid);

        let currentlyPlaying = null;

        // Try to find up to 51 audio files
        for (let i = 1; i <= 51; i++) {
            const fileName = `audio/audio${i}.m4a`;
            try {
                // Check if file exists
                const res = await fetch(fileName, { method: 'HEAD' });
                if (res.ok) {
                    const card = document.createElement('div');
                    card.className = 'audio-card';
                    card.innerHTML = `
                        <button class="play-btn">▶</button>
                        <div class="audio-info">
                            <div class="audio-name">Call Recording ${i}</div>
                            <div style="font-size:0.8rem; color:#888;">Audio Memory</div>
                        </div>
                        <audio src="${fileName}" preload="none"></audio>
                    `;

                    const btn = card.querySelector('.play-btn');
                    const audio = card.querySelector('audio');

                    btn.addEventListener('click', () => {
                        if (audio.paused) {
                            // Stop others
                            if (currentlyPlaying && currentlyPlaying !== audio) {
                                currentlyPlaying.pause();
                                currentlyPlaying.currentTime = 0;
                                const otherBtn = currentlyPlaying.parentElement.querySelector('.play-btn');
                                if (otherBtn) otherBtn.textContent = '▶';
                            }
                            audio.play();
                            btn.textContent = '⏸';
                            currentlyPlaying = audio;
                        } else {
                            audio.pause();
                            btn.textContent = '▶';
                        }
                    });

                    audio.addEventListener('ended', () => {
                        btn.textContent = '▶';
                        currentlyPlaying = null;
                        // Auto play next could be added here
                    });

                    grid.appendChild(card);
                }
            } catch (e) { console.log('Error checking audio:', e); }
        }
        audioLoaded = true;
    }

    // 2. Load Photo Gallery (with audio on click)
    async function loadGallery() {
        const container = document.getElementById('gallery-panel-content');
        if (!container) return; // Should exist from tabs-module.js

        const grid = document.createElement('div');
        grid.className = 'photo-grid';
        container.appendChild(grid);

        // Pre-calculate audio mapping
        const audioFiles = [];
        for (let k = 1; k <= 51; k++) audioFiles.push(`audio/audio${k}.m4a`);

        let found = 0;
        const prefixes = ['photo', 'pic', 'image'];
        const extensions = ['jpg', 'jpeg', 'png', 'JPG', 'JPEG', 'PNG'];

        // Search for photos
        for (let i = 1; i <= 50; i++) {
            for (const prefix of prefixes) {
                for (const ext of extensions) {
                    const src = `images/${prefix}${i}.${ext}`;
                    try {
                        const res = await fetch(src, { method: 'HEAD' });
                        if (res.ok) {
                            found++;
                            const polaroid = document.createElement('div');
                            polaroid.className = 'polaroid';
                            polaroid.innerHTML = `
                                 <div class="polaroid-img">
                                    <img src="${src}" style="width:100%; height:100%; object-fit:cover;" loading="lazy">
                                 </div>
                                 <div class="polaroid-caption">Memory ${found}</div>
                            `;

                            // Audio interaction
                            const audioSrc = audioFiles[(found - 1) % audioFiles.length];
                            const audio = new Audio(audioSrc);
                            polaroid.addEventListener('click', () => {
                                audio.currentTime = 0;
                                audio.play();
                                // Optional: add visual feedback
                                polaroid.style.transform = 'scale(0.95)';
                                setTimeout(() => polaroid.style.transform = '', 200);
                            });

                            grid.appendChild(polaroid);
                            break; // Found this number (with this prefix/ext), move to next 'prefix'?? 
                            // Actually we want to stop checking other extensions for this specific 'i' + 'prefix' combo?
                            // But usually i is the unique ID. 
                            // If we have photo1.jpg AND pic1.jpg, do we show both?
                            // My loop structure: i -> prefix -> ext.
                            // If I break here, I continue to next ext? No, I want to continue to next PREFIX?
                            // Or next I?
                            // Let's assume unique ID 'i' is key.
                            // But user might have pic1 and photo1.
                            // I should probably finding ANY match for 'i' breaks to next 'i'?
                            // Or just find EVERYTHING?
                            // Finding everything is safer.
                            // But duplicates?
                            // I'll leave 'break' out to find everything?
                            // No, if I have pic1.jpg and pic1.png (same image), show both?
                            // I'll break to next ext.
                        }
                    } catch (e) { }
                }
            }
        }
        galleryLoaded = true;
    }

    // 3. Load Dreams
    async function loadDreams() {
        const container = document.getElementById('dreams-panel-content');
        if (!container) return;

        const grid = document.createElement('div');
        grid.className = 'photo-grid';
        container.appendChild(grid);

        for (let i = 1; i <= 20; i++) {
            const src = `dreamed_moments/dream${i}.png`;
            try {
                const res = await fetch(src, { method: 'HEAD' });
                if (res.ok) {
                    const polaroid = document.createElement('div');
                    polaroid.className = 'polaroid';
                    polaroid.innerHTML = `
                             <div class="polaroid-img">
                                <img src="${src}" style="width:100%; height:100%; object-fit:cover;" loading="lazy">
                             </div>
                             <div class="polaroid-caption">Dream ${i}</div>
                    `;
                    grid.appendChild(polaroid);
                }
            } catch (e) { }
        }
        dreamsLoaded = true;
    }

})();
