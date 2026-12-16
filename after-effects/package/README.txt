SENSITIVE GROUP - Company Profile Film (78 s, 1920x1080, 30 fps)
After Effects project package
===============================================================

QUICK START
  1. Install all the fonts in /Fonts (double-click > Install). Restart After Effects.
       Anton-Regular, PlusJakartaSans Regular / Medium / SemiBold / Bold / ExtraBold
  2. Unzip the whole package and keep the folder structure as it is.
  3. In After Effects: File > Scripts > Run Script File...
       pick  Build_SENSITIVE_Profile_Film.jsx  (in the main folder)
  4. It builds everything (about a minute) and opens "00 MASTER - SENSITIVE Profile Film".
  5. File > Save As... and save the .aep inside this folder.
  Works in After Effects 2022 or newer. Mixed-colour headlines (white + teal in one line)
  need AE 24.3 or newer; older versions show them in one colour (just recolour the words).

WHAT IS IN THE PROJECT
  00 MASTER - SENSITIVE Profile Film
     - Section precomps placed at their times, with markers for each section
     - 3D PLATE (bottom layer): the logo spin at the start, the conference carousel,
       and the activations photo wall. These were 3D (WebGL) in the original, so they
       come in as a rendered video plate.
     - MUSIC - Bongololo (Epidemic Sound edit, 78 s)
     - REFERENCE - final render: a disabled guide layer. Switch it on to compare.

  Section comps (Project panel > SENSITIVE Profile Film > Section Comps)
     Intro Logo, 01 Who We Are, 02 Vision Mission Values, 03 Our Services,
     04 Conferences, 05 Sports Events, 06 Sponsorship & Partnership,
     07 Creative & Campaigns, 08 Activations, 09 Clients, End Card,
     Chapter Tag (the "05 - SPORTS EVENTS" labels), Transition Wipes, Flash, Fade In-Out

  Inside each section:
     - Every text is a live text layer: double-click to retype.
     - Every photo / logo is its own layer: select it, then Alt-drag (Option-drag on
       a Mac) a new file from the Project panel onto it to swap it and keep the animation.
     - Shapes, cards, gradients and backgrounds are PNG layers (Footage/Graphics).
     - All animation is keyframed: position (separate X/Y), scale, rotation, opacity,
       and Gaussian Blur where the original had motion blur.
     - Reveals and wipes use a white rectangle shape layer named "... [matte]" placed
       above the layer it reveals (Track Matte: Alpha). Animate its Size / Position
       to change a wipe.

COMMON CHANGES
  - Change a word:     open the section comp > double-click the text layer.
  - Change the email /
    contact line:      open "End Card".
  - Swap a photo:      Alt-drag the new image onto the layer (keeps all keyframes).
  - Add sponsors:      open "09 Clients" or "End Card", duplicate a logo tile + logo
                       layer, move it, and Alt-drag the new logo onto the copy.
  - Retime a section:  in the MASTER, slide the section comp, or trim it.
  - Change the music:  replace the MUSIC layer.

FOLDERS
  Build_SENSITIVE_Profile_Film.jsx   the builder script (run this)
  Scripts/    film_data.jsxinc (the animation data the builder reads)
  Fonts/      Anton, Plus Jakarta Sans (SIL Open Font License)
  Footage/    Images, Graphics, Video (PMC Golf League clips), Plates, Audio, Reference

NOTES
  - The PMC Golf League clips come from the 360p YouTube video. Ask for the original
    high-resolution file and Alt-drag it in to replace them.
  - Some of the event photos came from WhatsApp (1080 px). Replace them with the
    original files when you have them.
  - The music is an Epidemic Sound track. It needs an active Epidemic Sound licence
    on the account that publishes the film.
