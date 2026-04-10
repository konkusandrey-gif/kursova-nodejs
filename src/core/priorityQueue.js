/*Lab 4*/
class PriorityQueue {
    constructor() {
        this.queue = [];
    }

    // Добавить элемент с приоритетом
    enqueue(item, priority) {
        this.queue.push({ item, priority, addedAt: Date.now() });
        
        // Сортируем: сначала высокий приоритет (цифра больше = приоритет выше).
        // Если приоритеты равны, первым идет тот, что добавлен раньше (стандартное FIFO).
        this.queue.sort((a, b) => {
            if (b.priority !== a.priority) {
                return b.priority - a.priority;
            }
            return a.addedAt - b.addedAt;
        });
    }

    // Забрать элемент (высший приоритет, низший, самый старый или самый новый)
    dequeue(mode = 'highest') {
        if (this.isEmpty()) return null;

        switch (mode) {
            case 'highest': return this.queue.shift(); // (самый важный)
            case 'lowest':  return this.queue.pop();   // (наименее важный)
            case 'oldest': {
                const oldestIndex = this.queue.reduce((minIdx, cur, idx, arr) => 
                    cur.addedAt < arr[minIdx].addedAt ? idx : minIdx, 0);
                return this.queue.splice(oldestIndex, 1)[0];
            }
            case 'newest': {
                const newestIndex = this.queue.reduce((maxIdx, cur, idx, arr) => 
                    cur.addedAt > arr[maxIdx].addedAt ? idx : maxIdx, 0);
                return this.queue.splice(newestIndex, 1)[0];
            }
            default: return this.queue.shift();
        }
    }

    peek(mode = 'highest') {
        if (this.isEmpty()) return null;
        if (mode === 'highest') return this.queue[0];
        if (mode === 'lowest') return this.queue[this.queue.length - 1];
        return this.queue[0];
    }

    isEmpty() {
        return this.queue.length === 0;
    }
    size() {
        return this.queue.length;
    }
}

module.exports = PriorityQueue;