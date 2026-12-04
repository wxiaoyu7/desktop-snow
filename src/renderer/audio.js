// 圣诞八音盒：内置 5 首 CC-BY 4.0 曲目（Kevin MacLeod / incompetech.com），支持本地导入。

const TRACKS = [
  'We Wish You.mp3',
  'Jingle Bells.mp3',
  'Deck the Halls B.mp3',
  'Silent Night.mp3',
  'Dance Of The Sugar Plum Fairies.mp3'
];

const AudioBox = {
  audio: null,
  current: null,

  trackUrl(file) {
    // 打包后 / 开发态资源均位于项目根 assets/music，用绝对路径避免相对目录偏差
    return `../../assets/music/${file}`;
  },

  play(file) {
    this.stop();
    const url = this.trackUrl(file);
    this.audio = new Audio(url);
    this.audio.loop = true;
    this.audio.volume = 0.6;
    this.current = file;
    this.audio.play().catch(() => { /* 自动播放被拦截时，等待用户在面板开启 */ });
  },

  stop() {
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.audio = null;
    }
  },

  toggle(on, file) {
    if (on) this.play(file || this.current || TRACKS[0]);
    else this.stop();
  }
};
