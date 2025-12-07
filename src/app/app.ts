import { Component, signal, computed, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

export interface Todo {
  id: number;
  task: string;
  done: boolean;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, FormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  newTask = signal('');
  filter = signal<'all' | 'active' | 'completed'>('all');
  taskList = signal<Todo[]>([]);

  constructor() {
    // Check if localStorage is available (browser environment)
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('todos');
      if (saved) {
        try {
          this.taskList.set(JSON.parse(saved));
        } catch (e) {
          console.error('Error parsing todos', e);
        }
      }

      effect(() => {
        localStorage.setItem('todos', JSON.stringify(this.taskList()));
      });
    }
  }

  filteredTaskList = computed(() => {
    const filter = this.filter();
    const tasks = this.taskList();
    if (filter === 'active') return tasks.filter(t => !t.done);
    if (filter === 'completed') return tasks.filter(t => t.done);
    return tasks;
  });

  addTodo() {
    if (!this.newTask().trim()) return;
    this.taskList.update(tasks => [
      { id: Date.now(), task: this.newTask(), done: false },
      ...tasks
    ]);
    this.newTask.set('');
  }

  deleteTask(id: number) {
    this.taskList.update(tasks => tasks.filter(t => t.id !== id));
  }

  toggleTask(id: number) {
    this.taskList.update(tasks => 
      tasks.map(t => t.id === id ? { ...t, done: !t.done } : t)
    );
  }

  setFilter(filter: 'all' | 'active' | 'completed') {
    this.filter.set(filter);
  }
}
