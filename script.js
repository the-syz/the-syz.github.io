class TimeManager {
    constructor() {
        this.selectedTimezone = 'Asia/Shanghai';
        this.isCountdownMode = false;
        this.countdownRemaining = 0;
        this.countdownInterval = null;
        this.onCountdownUpdate = null;
        this.onNewYear = null;
        this.lastCheckedYear = null;
        this.autoCountdownTriggered = false;
    }

    getCurrentTime(timezone) {
        const now = new Date();
        return new Date(now.toLocaleString('en-US', { timeZone: timezone }));
    }

    formatTime(date) {
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const seconds = date.getSeconds().toString().padStart(2, '0');
        return `${hours}:${minutes}:${seconds}`;
    }

    calculateCountdown(timezone) {
        const now = new Date();
        const timezoneTime = new Date(now.toLocaleString('en-US', { timeZone: timezone }));
        const currentYear = timezoneTime.getFullYear();
        const currentMonth = timezoneTime.getMonth();
        const currentDate = timezoneTime.getDate();
        
        // 判断是否已经过了今年的元旦
        const isAfterNewYear = (currentMonth > 0) || (currentMonth === 0 && currentDate > 1);
        
        // 根据是否已经过了今年元旦，确定目标年份
        const targetYear = isAfterNewYear ? currentYear + 1 : currentYear;
        
        // 创建指定时区的目标日期（下一个元旦）
        const targetDateStr = `${targetYear}-01-01T00:00:00`;
        const targetDate = new Date(targetDateStr);
        const timezoneTargetDate = new Date(targetDate.toLocaleString('en-US', { timeZone: timezone }));
        
        // 计算时间差（始终为正值）
        const diff = timezoneTargetDate - timezoneTime;
        
        // 计算天数和小时数
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        
        return `${days}天 ${hours}小时`;
    }

    hasCrossedNewYear(timezone) {
        const now = new Date();
        const timezoneTime = new Date(now.toLocaleString('en-US', { timeZone: timezone }));
        const localTime = new Date();
        
        const timezoneYear = timezoneTime.getFullYear();
        const localYear = localTime.getFullYear();
        
        return timezoneYear > localYear;
    }

    checkNewYear(currentTime) {
        const currentYear = currentTime.getFullYear();
        const currentMonth = currentTime.getMonth();
        const currentDate = currentTime.getDate();
        const currentHours = currentTime.getHours();
        const currentMinutes = currentTime.getMinutes();
        const currentSeconds = currentTime.getSeconds();

        if (currentMonth === 0 && currentDate === 1 && currentHours === 0 && currentMinutes === 0 && currentSeconds === 0) {
            if (this.lastCheckedYear !== currentYear) {
                this.lastCheckedYear = currentYear;
                if (this.onNewYear) {
                    this.onNewYear();
                }
            }
        }
    }

    checkAutoCountdown(currentTime) {
        const currentMonth = currentTime.getMonth();
        const currentDate = currentTime.getDate();
        const currentHours = currentTime.getHours();
        const currentMinutes = currentTime.getMinutes();
        const currentSeconds = currentTime.getSeconds();

        if (currentMonth === 11 && currentDate === 31 && currentHours === 23 && currentMinutes === 59 && !this.autoCountdownTriggered) {
            this.autoCountdownTriggered = true;
            this.isAutoCountdown = true;
            return true;
        }
        return false;
    }

    startOneMinuteCountdown(onUpdate) {
        this.isCountdownMode = true;
        this.countdownRemaining = 60;
        this.onCountdownUpdate = onUpdate;
        
        if (this.countdownInterval) {
            clearInterval(this.countdownInterval);
        }
        
        const displayTime = () => {
            if (this.countdownRemaining <= 0) {
                clearInterval(this.countdownInterval);
                this.isCountdownMode = false;
                if (this.onCountdownUpdate) {
                    this.onCountdownUpdate('新年快乐', true);
                }
                return;
            }
            
            const minutes = Math.floor(this.countdownRemaining / 60).toString().padStart(2, '0');
            const seconds = (this.countdownRemaining % 60).toString().padStart(2, '0');
            const timeStr = `${minutes}:${seconds}`;
            
            if (this.onCountdownUpdate) {
                this.onCountdownUpdate(timeStr, false);
            }
            
            this.countdownRemaining--;
        };
        
        displayTime();
        this.countdownInterval = setInterval(displayTime, 1000);
    }

    stopCountdown() {
        if (this.countdownInterval) {
            clearInterval(this.countdownInterval);
            this.countdownInterval = null;
        }
        this.isCountdownMode = false;
    }
}

class AnimationManager {
    constructor() {
        this.celebrationElement = document.getElementById('celebration');
        this.fireworkContainer = document.getElementById('firework-container');
    }

    showCelebration(isAuto = false) {
        const celebrationText = document.querySelector('.celebration-text');
        celebrationText.textContent = isAuto ? '新年快乐' : '快乐';
        
        this.celebrationElement.classList.add('show');
        this.createFireworks();
        
        setTimeout(() => {
            this.hideCelebration();
        }, 8000);
    }

    hideCelebration() {
        this.celebrationElement.classList.remove('show');
        this.clearFireworks();
    }

    createFireworks() {
        const colors = ['#e8b28f', '#e9b692', '#c98d6e', '#f2c4a4'];
        
        for (let i = 0; i < 15; i++) {
            setTimeout(() => {
                this.createFirework(colors);
            }, i * 300);
        }
    }

    createFirework(colors) {
        const centerX = Math.random() * 80 + 10;
        const centerY = Math.random() * 60 + 20;
        const particleCount = 30;
        const color = colors[Math.floor(Math.random() * colors.length)];

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'firework';
            particle.style.backgroundColor = color;
            particle.style.left = `${centerX}%`;
            particle.style.top = `${centerY}%`;
            
            const angle = (i / particleCount) * Math.PI * 2;
            const distance = Math.random() * 100 + 50;
            const x = Math.cos(angle) * distance;
            const y = Math.sin(angle) * distance;
            
            particle.style.setProperty('--x', `${x}px`);
            particle.style.setProperty('--y', `${y}px`);
            
            this.fireworkContainer.appendChild(particle);
            
            setTimeout(() => {
                particle.remove();
            }, 1000);
        }
    }

    clearFireworks() {
        this.fireworkContainer.innerHTML = '';
    }
}

class BarrageManager {
    constructor() {
        this.container = document.getElementById('barrage-container');
        this.messages = [
            "新年快乐，记得早点休息哦！😴", "2026年终于来了，你的减肥计划准备好了吗？🏃", "新年新气象，旧账先不算了吧！😂", "祝大家新年快乐，红包多多！🧧", "新年愿望清单写好了吗？别写太多啊！📝",
            "跨年啦，今晚不睡明天起不来！😴", "新年好，记得给爸妈打个电话！📞", "万事如意，除了减肥不太如意！🍔", "心想事成，但别想太多容易失眠！💭", "财源滚滚，记得分我一点！💰",
            "身体健康，少吃点夜宵吧！🌙", "工作顺利，别太拼了注意休息！☕", "学业进步，考试全过不用补考！📚", "家庭幸福，少跟爸妈吵架！👨‍👩‍👧‍👦", "爱情甜蜜，单身狗也要加油！❤️",
            "好运连连，记得买彩票！🍀", "步步高升，别爬太快小心摔！📈", "前程似锦，路要慢慢走别急！🌸", "笑口常开，皱纹会变多的！😄", "平安喜乐，出门注意安全！🚗",
            "新年大吉，记得发红包给我！🧧", "恭喜发财，发财了别忘了我！💸", "年年有余，银行卡余额有余！💳", "岁岁平安，别熬夜太晚了！🌙", "吉祥如意，好事要自己争取！🎋",
            "龙马精神，别像龙一样懒！🐴", "虎虎生威，别像老虎一样凶！🐯", "兔年大吉，别像兔子一样跳来跳去！🐰", "蛇年吉祥，别像蛇一样冷！🐍", "马到成功，别像马一样跑太快！🏆",
            "羊年如意，别像羊一样温吞！🐑", "猴年快乐，别像猴子一样调皮！🐵", "鸡年大吉，别像鸡一样早叫！🐔", "狗年旺旺，别像狗一样贪吃！🐕", "猪年顺利，别像猪一样懒！🐷",
            "春风得意，别得意忘形了！🌺", "夏花绚烂，记得防晒别晒黑！🌻", "秋实累累，收获的季节要努力！🍎", "冬雪皑皑，记得多穿点衣服！❄️", "四季平安，每个季节都要注意身体！🌿",
            "月圆人圆，记得吃月饼！🌕", "花好月圆，记得赏月！🌸", "团圆美满，记得回家吃饭！🎑", "幸福美满，记得珍惜眼前人！💕", "快乐每一天，别让烦恼打扰你！🎈",
            "梦想成真，记得脚踏实地！⭐", "未来可期，别把未来想得太远！🌅", "勇敢前行，记得带上勇气！🚴", "不忘初心，记得最初的梦想！💎", "砥砺前行，记得休息一下！⚡",
            "新年新起点，记得给自己定个小目标！🎯", "新征程开始，记得带上好心情！🛤️", "新希望，记得保持乐观！🌱", "新梦想，记得努力实现！💭", "新开始，记得放下过去！🆕"
        ];
        this.colors = ['#c97b4f', '#d48c6a', '#a65e3d', '#e8a87c'];
        this.timer = null;
    }

    getRandomColor() {
        return this.colors[Math.floor(Math.random() * this.colors.length)];
    }

    getRandomInterval() {
        return Math.floor(Math.random() * 5000) + 10000;
    }

    createBarrage() {
        const barrage = document.createElement('div');
        barrage.className = 'barrage';
        barrage.textContent = this.messages[Math.floor(Math.random() * this.messages.length)];
        barrage.style.color = this.getRandomColor();
        barrage.style.top = `${Math.random() * 80 + 10}%`;
        this.container.appendChild(barrage);
        
        setTimeout(() => {
            barrage.remove();
        }, 8000);
    }

    startBarrageTimer() {
        const scheduleNextBarrage = () => {
            this.createBarrage();
            const interval = this.getRandomInterval();
            this.timer = setTimeout(scheduleNextBarrage, interval);
        };
        scheduleNextBarrage();
    }

    stopBarrageTimer() {
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
    }
}

const timeManager = new TimeManager();
const animationManager = new AnimationManager();
const barrageManager = new BarrageManager();

function updateTime() {
    try {
        const currentTime = timeManager.getCurrentTime(timeManager.selectedTimezone);
        const timeStr = timeManager.formatTime(currentTime);
        
        if (timeManager.checkAutoCountdown(currentTime)) {
            handleOneMinuteClick();
        }
        
        const mainTimeElement = document.getElementById('main-time');
        const countdownElement = document.getElementById('countdown');
        
        if (timeManager.isCountdownMode) {
            mainTimeElement.classList.add('countdown-mode');
            countdownElement.textContent = timeStr;
        } else {
            mainTimeElement.classList.remove('countdown-mode');
            mainTimeElement.textContent = timeStr;
            countdownElement.textContent = `距离跨年还有 ${timeManager.calculateCountdown(timeManager.selectedTimezone)}`;
        }
        
        timeManager.checkNewYear(currentTime);
    } catch (error) {
        console.warn('时间更新失败:', error);
    }
}

function handleTimezoneChange(event) {
    timeManager.selectedTimezone = event.target.value;
    timeManager.stopCountdown();
    updateTime();
}

function updateTimezoneOptions() {
    const timezoneSelect = document.getElementById('timezone');
    const options = timezoneSelect.options;
    
    const timezoneOffsets = [
        { timezone: 'Australia/Sydney', offset: 11 },
        { timezone: 'Asia/Tokyo', offset: 9 },
        { timezone: 'Asia/Shanghai', offset: 8 },
        { timezone: 'Asia/Singapore', offset: 8 },
        { timezone: 'Asia/Dubai', offset: 4 },
        { timezone: 'Europe/Paris', offset: 1 },
        { timezone: 'Europe/London', offset: 0 },
        { timezone: 'UTC', offset: 0 },
        { timezone: 'America/Chicago', offset: -6 },
        { timezone: 'America/New_York', offset: -5 },
        { timezone: 'America/Los_Angeles', offset: -8 }
    ];
    
    const now = new Date();
    const currentYear = now.getFullYear();
    const nextYear = currentYear + 1;
    
    let nextNewYearTimezone = null;
    let minTimeToNewYear = Infinity;
    
    for (let i = 0; i < options.length; i++) {
        const timezone = options[i].value;
        const timezoneTime = new Date(now.toLocaleString('en-US', { timeZone: timezone }));
        const timezoneYear = timezoneTime.getFullYear();
        
        const hasCrossed = timezoneYear > currentYear;
        
        if (hasCrossed) {
            options[i].style.color = '#999999';
            options[i].style.opacity = '0.5';
            options[i].style.fontWeight = 'normal';
            options[i].style.backgroundColor = 'transparent';
            options[i].style.border = 'none';
        } else {
            const nextYearDate = new Date(nextYear, 0, 1);
            const diff = nextYearDate - timezoneTime;
            
            if (diff < minTimeToNewYear) {
                minTimeToNewYear = diff;
                nextNewYearTimezone = timezone;
            }
            
            options[i].style.color = '#8b6f47';
            options[i].style.opacity = '1';
            options[i].style.fontWeight = 'normal';
            options[i].style.backgroundColor = 'transparent';
            options[i].style.border = 'none';
        }
    }
    
    if (nextNewYearTimezone) {
        for (let i = 0; i < options.length; i++) {
            if (options[i].value === nextNewYearTimezone) {
                options[i].style.fontWeight = 'bold';
                options[i].style.backgroundColor = 'rgba(201, 123, 79, 0.2)';
                options[i].style.border = '2px solid #c97b4f';
                break;
            }
        }
    }
}

function handleOneMinuteClick() {
    timeManager.isAutoCountdown = false;
    timeManager.startOneMinuteCountdown((timeStr, isFinished) => {
        const currentTime = timeManager.getCurrentTime(timeManager.selectedTimezone);
        const displayTime = timeManager.formatTime(currentTime);
        
        const mainTimeElement = document.getElementById('main-time');
        const countdownElement = document.getElementById('countdown');
        
        if (isFinished) {
            mainTimeElement.classList.remove('countdown-mode');
            mainTimeElement.textContent = '新年快乐';
            countdownElement.textContent = displayTime;
            animationManager.showCelebration(timeManager.isAutoCountdown);
        } else {
            mainTimeElement.classList.add('countdown-mode');
            mainTimeElement.textContent = timeStr;
            countdownElement.textContent = displayTime;
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    timeManager.onNewYear = () => {
        document.getElementById('main-time').textContent = '新年快乐';
        animationManager.showCelebration(true);
    };
    
    updateTime();
    updateTimezoneOptions();
    setInterval(updateTime, 1000);
    
    document.getElementById('timezone').addEventListener('change', handleTimezoneChange);
    document.getElementById('one-minute-btn').addEventListener('click', handleOneMinuteClick);
    
    barrageManager.startBarrageTimer();
});
