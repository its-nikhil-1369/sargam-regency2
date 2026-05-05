import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                about: resolve(__dirname, 'about.html'),
                admin: resolve(__dirname, 'admin.html'),
                amenities: resolve(__dirname, 'amenities.html'),
                booking: resolve(__dirname, 'booking.html'),
                contact: resolve(__dirname, 'contact.html'),
                dining: resolve(__dirname, 'dining.html'),
                experiences: resolve(__dirname, 'experiences.html'),
                gallery: resolve(__dirname, 'gallery.html'),
                'room-deluxe': resolve(__dirname, 'room-deluxe.html'),
                rooms: resolve(__dirname, 'rooms.html'),
                'virtual-tour': resolve(__dirname, 'virtual-tour.html'),
                404: resolve(__dirname, '404.html'),
            },
        },
    },
});
