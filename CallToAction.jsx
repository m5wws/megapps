
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  @apply bg-black text-white overflow-x-hidden;
  font-family: 'DM Sans', sans-serif;
  cursor: none; /* Hide default cursor for custom cursor */
}

/* Ensure interactive elements show pointer cursor if custom cursor fails or for accessibility */
a, button, input, select, textarea, [role="button"] {
  cursor: none;
}

/* Scrollbar Styling */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: #0a0a0a;
}

::-webkit-scrollbar-thumb {
  background: #333;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #555;
}

/* Selection Color */
::selection {
  background: rgba(168, 85, 247, 0.3);
  color: white;
}
