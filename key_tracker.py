from pynput import keyboard
from collections import defaultdict
from datetime import datetime
import json
import os
import threading
import time
import signal
import sys

STATS_DIR = "stats"

class PrivacyKeyTracker:
    def __init__(self, batch_minutes=5):
        self.batch_interval = batch_minutes * 60
        self.current_batch = defaultdict(int)
        self.batch_start_time = datetime.now()
        self.running = True
        self.lock = threading.Lock()
        os.makedirs(STATS_DIR, exist_ok=True)
        self.stats_file = os.path.join(STATS_DIR, f"key_stats_{datetime.now().strftime('%Y%m%d')}.json")
        
    def normalize_character(self, char):
        """Normalize characters for consistent statistics"""
        if char == 'BACKSPACE':
            return 'backspace'
        elif char in ' \t\n':
            return 'space'
        elif char.isalpha():
            return char.lower()
        elif char.isdigit():
            return char
        elif char in '.,!?;:-\'"':
            return 'punctuation'
        else:
            return 'other'
            
    def on_key_press(self, key):
        """Handle key press events"""
        try:
            if hasattr(key, 'char') and key.char:
                char = self.normalize_character(key.char)
                self.record_keypress(char)
            elif key == keyboard.Key.space:
                self.record_keypress('space')
            elif key == keyboard.Key.enter:
                self.record_keypress('space')  # Treat enter as space
            elif key == keyboard.Key.tab:
                self.record_keypress('space')  # Treat tab as space
            elif key == keyboard.Key.backspace:
                self.record_keypress('backspace')
        except Exception as e:
            print(f"Key processing error: {e}")
            
    def record_keypress(self, char):
        """Record keypress in current batch"""
        with self.lock:
            self.current_batch[char] = self.current_batch.get(char, 0) + 1
            
    def process_batch(self):
        """Aggregate and store statistics, destroy raw data"""
        with self.lock:
            if not self.current_batch:
                return
                
            # Create statistics summary
            total_presses = sum(self.current_batch.values())
            stats = {
                'batch_start': self.batch_start_time.isoformat(),
                'batch_end': datetime.now().isoformat(),
                'total_presses': total_presses,
                'unique_characters': len(self.current_batch),
                'character_counts': dict(self.current_batch),
                'backspace_ratio': self.current_batch.get('backspace', 0) / total_presses if total_presses > 0 else 0
            }
            
            # Store to file
            self.save_statistics(stats)
            
            # 🔒 PRIVACY: Permanently destroy raw data
            self.current_batch.clear()
            self.batch_start_time = datetime.now()
            
    def save_statistics(self, stats):
        """Save statistics to file"""
        try:
            with open(self.stats_file, 'a') as f:
                f.write(json.dumps(stats) + '\n')
            print(f"📊 Saved batch: {stats['total_presses']} keypresses, {stats['unique_characters']} unique characters")
        except Exception as e:
            print(f"Error saving statistics: {e}")
            
    def get_favorite_character(self):
        """Get current favorite character (most pressed)"""
        with self.lock:
            if self.current_batch:
                return max(self.current_batch.items(), key=lambda x: x[1])
            return None
            
    def start_batch_timer(self):
        """Start the 5-minute batch processing timer"""
        if self.running:
            self.process_batch()
            # Schedule next batch
            timer = threading.Timer(self.batch_interval, self.start_batch_timer)
            timer.daemon = True
            timer.start()
            
    def start(self):
        """Start the key tracker"""
        print("🔐 Privacy Key Tracker Starting...")
        print("✅ Raw keypresses are deleted every 5 minutes")
        print("✅ Only statistics are saved to file")
        print("✅ Press Ctrl+C to stop")
        
        # Start batch timer
        self.start_batch_timer()
        
        # Start key listener
        listener = keyboard.Listener(on_press=self.on_key_press)
        listener.start()
        
        # Show initial stats
        self.show_quick_stats()
        
        try:
            # Keep running until interrupted
            while self.running:
                time.sleep(1)
                self.show_live_stats()
        except KeyboardInterrupt:
            self.stop(listener)
            
    def show_quick_stats(self):
        """Show quick statistics"""
        print("\n--- Quick Stats ---")
        print("📈 Tracking active!")
        print("⏱️  Batches saved every 5 minutes")
        print("💾 Statistics file:", self.stats_file)
        print("Press keys to start collecting data...")
        print("-------------------\n")
        
    def show_live_stats(self):
        """Show live statistics every 30 seconds"""
        if int(time.time()) % 30 == 0:  # Every 30 seconds
            with self.lock:
                if self.current_batch:
                    total = sum(self.current_batch.values())
                    favorite = max(self.current_batch.items(), key=lambda x: x[1])
                    print(f"🎯 Live: {total} presses, Favorite: '{favorite[0]}' ({favorite[1]} times)")
                    
    def stop(self, listener):
        """Stop the tracker safely"""
        print("\n🛑 Stopping tracker...")
        self.running = False
        
        # Process final batch
        self.process_batch()
        
        # Stop key listener
        listener.stop()
        
        print("✅ Final statistics saved")
        print("✅ All raw data has been destroyed")
        
        # Show summary
        self.show_final_summary()
        sys.exit(0)
        
    def show_final_summary(self):
        """Show final summary of collected data"""
        try:
            with open(self.stats_file, 'r') as f:
                batches = [json.loads(line) for line in f if line.strip()]
                
            if batches:
                total_presses = sum(batch['total_presses'] for batch in batches)
                total_chars = sum(batch['unique_characters'] for batch in batches)
                avg_backspace = sum(batch['backspace_ratio'] for batch in batches) / len(batches)
                
                print("\n--- Final Summary ---")
                print(f"📊 Total keypresses tracked: {total_presses:,}")
                print(f"🔤 Unique characters used: {total_chars}")
                print(f"🔄 Average backspace rate: {avg_backspace:.1%}")
                print(f"📁 Statistics saved to: {self.stats_file}")
                print("---------------------")
        except Exception as e:
            print(f"Could not load summary: {e}")

def main():
    """Main application entry point"""
    tracker = PrivacyKeyTracker(batch_minutes=5)
    tracker.start()

if __name__ == "__main__":
    main()