var cats = {
  warmup: { name: "Warm-Up", icon: "🔥", color: "#FF8A3D" },
  home: { name: "Home", icon: "🏠", color: "#4ADE80" },
  gym: { name: "Gym", icon: "🏋️", color: "#60A5FA" },
  core: { name: "Core & Abs", icon: "🎯", color: "#FACC15" },
  cardio: { name: "Cardio & HIIT", icon: "⚡", color: "#F472B6" },
  boxoff: { name: "Boxing Offense", icon: "🥊", color: "#F87171" },
  boxdef: { name: "Boxing Defense", icon: "🛡️", color: "#A78BFA" },
  stretch: { name: "Stretching", icon: "🧘", color: "#2DD4BF" }
};

var equipNames = {
  none: "No equipment", dumbbell: "Dumbbells", barbell: "Barbell", machine: "Machine",
  cable: "Cable machine", bench: "Bench", bar: "Pull-up bar", bag: "Heavy bag",
  rope: "Jump rope", chair: "Chair or step", wall: "Wall", treadmill: "Treadmill"
};

var exList = [];

function ex(id, name, cat, type, base, muscles, equip, place, steps, tip, more) {
  var e = {
    id: id, name: name, cat: cat, type: type, base: base, muscles: muscles,
    equip: equip, place: place, steps: steps, tip: tip,
    perSide: false, kid: true, alt: null, noScale: false, cue: ""
  };
  if (more) {
    for (var k in more) e[k] = more[k];
  }
  exList.push(e);
}

ex("jacks", "Jumping Jacks", "warmup", "time", 40, "Full body", "none", "both",
  ["Stand tall with feet together and arms at your sides.", "Jump your feet out wide while swinging your arms overhead.", "Jump back to the start and keep a steady rhythm."],
  "Land softly on the balls of your feet.");
ex("armcircles", "Arm Circles", "warmup", "time", 30, "Shoulders", "none", "both",
  ["Hold your arms straight out to the sides.", "Make small circles forward, slowly getting bigger.", "Halfway through, switch to backward circles."],
  "Keep your shoulders down away from your ears.");
ex("highknees", "High Knees", "warmup", "time", 30, "Legs, cardio", "none", "both",
  ["Run in place.", "Drive each knee up to hip height.", "Pump your arms and stay on the balls of your feet."],
  "Go slower and lower if you need to, just keep moving.");
ex("buttkicks", "Butt Kicks", "warmup", "time", 30, "Hamstrings, cardio", "none", "both",
  ["Jog in place.", "Kick your heels up toward your glutes.", "Keep your knees pointing down."],
  "Stay light and quick.");
ex("legswings", "Leg Swings", "warmup", "time", 30, "Hips, hamstrings", "none", "both",
  ["Hold a wall or chair for balance.", "Swing one leg forward and back like a pendulum.", "Switch legs halfway."],
  "Start small and let the swing grow naturally.", { perSide: true });
ex("hipcircles", "Hip Circles", "warmup", "time", 30, "Hips, lower back", "none", "both",
  ["Stand with hands on hips, feet shoulder width.", "Draw big circles with your hips.", "Switch direction halfway."],
  "Keep your head still and let the hips do the work.");
ex("inchworm", "Inchworms", "warmup", "reps", 6, "Hamstrings, shoulders, core", "none", "both",
  ["Stand tall, then bend down and put your hands on the floor.", "Walk your hands out until you are in a plank.", "Walk your feet up to your hands and stand back up."],
  "Bend your knees as much as you need to reach the floor.");
ex("torsotwist", "Torso Twists", "warmup", "time", 30, "Spine, core", "none", "both",
  ["Stand with feet shoulder width and arms bent at chest height.", "Twist your upper body side to side.", "Let your back heel pivot as you turn."],
  "Smooth and controlled, no jerking.");
ex("wgs", "World's Greatest Stretch", "warmup", "reps", 4, "Hips, spine, hamstrings", "none", "both",
  ["Step into a deep lunge.", "Put the same side hand on the floor inside your front foot.", "Rotate and reach your other arm to the ceiling, then switch sides."],
  "Breathe out as you rotate.", { perSide: true });
ex("shadowwarm", "Easy Shadowboxing", "warmup", "time", 60, "Full body", "none", "both",
  ["Get in your boxing stance.", "Throw light, relaxed punches while bouncing on your toes.", "Move around and loosen up your shoulders."],
  "This is a warm-up. Stay at about 50 percent power.");

ex("pushup", "Push-Ups", "home", "reps", 10, "Chest, shoulders, triceps", "none", "both",
  ["Start in a high plank with hands slightly wider than shoulders.", "Lower your chest toward the floor with elbows at about 45 degrees.", "Push back up until your arms are straight."],
  "Keep your body in one straight line from head to heels.");
ex("kneepushup", "Knee Push-Ups", "home", "reps", 10, "Chest, shoulders, triceps", "none", "both",
  ["Start on your hands and knees with hands under your shoulders.", "Walk your hands forward so your body is straight from knees to head.", "Lower your chest and push back up."],
  "Great for building up to full push-ups.");
ex("inclinepushup", "Incline Push-Ups", "home", "reps", 10, "Chest, shoulders, triceps", "chair", "both",
  ["Put your hands on a sturdy table, couch or bench.", "Walk your feet back into a straight plank.", "Lower your chest to the edge and push away."],
  "The higher your hands, the easier it gets.");
ex("diamondpushup", "Diamond Push-Ups", "home", "reps", 8, "Triceps, chest", "none", "both",
  ["Make a diamond shape with your thumbs and pointer fingers under your chest.", "Lower slowly, keeping elbows close to your body.", "Press back up."],
  "Drop to your knees if your form breaks.");
ex("pikepushup", "Pike Push-Ups", "home", "reps", 8, "Shoulders, triceps", "none", "both",
  ["Start in a downward dog shape with hips high.", "Bend your elbows and lower the top of your head toward the floor.", "Push back up."],
  "Builds shoulder strength for handstands later.");
ex("squat", "Bodyweight Squats", "home", "reps", 15, "Quads, glutes", "none", "both",
  ["Stand with feet shoulder width, toes slightly out.", "Sit your hips back and down like sitting in a chair.", "Drive through your whole foot to stand up."],
  "Keep your chest up and knees moving in line with your toes.");
ex("jumpsquat", "Jump Squats", "home", "reps", 10, "Quads, glutes, power", "none", "both",
  ["Squat down.", "Explode up into a jump.", "Land softly and go right into the next squat."],
  "Soft landings protect your knees.");
ex("lunge", "Forward Lunges", "home", "reps", 10, "Quads, glutes", "none", "both",
  ["Stand tall.", "Step forward and lower until both knees are about 90 degrees.", "Push back to standing and switch legs."],
  "Keep your front knee over your ankle.", { perSide: true });
ex("revlunge", "Reverse Lunges", "home", "reps", 10, "Glutes, quads", "none", "both",
  ["Stand tall.", "Step one foot back and lower your back knee toward the floor.", "Push through your front heel to come back up."],
  "Easier on the knees than forward lunges.", { perSide: true });
ex("sidelunge", "Side Lunges", "home", "reps", 8, "Inner thighs, glutes", "none", "both",
  ["Stand with feet wide.", "Shift your weight to one side and bend that knee, keeping the other leg straight.", "Push back to the middle and switch."],
  "Sit your hips back like a squat.", { perSide: true });
ex("splitsquat", "Bulgarian Split Squats", "home", "reps", 8, "Quads, glutes", "chair", "both",
  ["Stand in front of a chair or bench and rest the top of one foot on it behind you.", "Lower your back knee toward the floor.", "Drive up through your front foot."],
  "Hold the wall if your balance is shaky.", { perSide: true });
ex("bridge", "Glute Bridges", "home", "reps", 15, "Glutes, hamstrings", "none", "both",
  ["Lie on your back with knees bent and feet flat.", "Squeeze your glutes and lift your hips up.", "Pause at the top, then lower slowly."],
  "Push through your heels, not your toes.");
ex("slbridge", "Single-Leg Glute Bridge", "home", "reps", 10, "Glutes, hamstrings", "none", "both",
  ["Lie on your back, one foot flat and the other leg straight up or out.", "Lift your hips using the planted leg.", "Lower with control."],
  "Keep your hips level, don't let one side drop.", { perSide: true });
ex("wallsit", "Wall Sit", "home", "time", 30, "Quads", "wall", "both",
  ["Lean your back flat against a wall.", "Slide down until your knees are bent at about 90 degrees.", "Hold the position and breathe."],
  "Go higher on the wall to make it easier.");
ex("calfraise", "Calf Raises", "home", "reps", 20, "Calves", "none", "both",
  ["Stand tall, holding something for balance if needed.", "Rise up onto your toes as high as you can.", "Lower slowly."],
  "Do them on a step edge for a bigger stretch.");
ex("chairdip", "Chair Dips", "home", "reps", 10, "Triceps", "chair", "both",
  ["Sit on the edge of a sturdy chair with hands next to your hips.", "Slide off and lower your body by bending your elbows.", "Press back up."],
  "Bend your knees to make it easier. Make sure the chair can't slide.");
ex("superman", "Superman Hold", "home", "reps", 12, "Lower back, glutes", "none", "both",
  ["Lie face down with arms stretched forward.", "Lift your arms, chest and legs off the floor.", "Hold for a second, then lower."],
  "Look at the floor to keep your neck relaxed.");
ex("stepup", "Step-Ups", "home", "reps", 10, "Quads, glutes", "chair", "both",
  ["Stand in front of a sturdy step or low bench.", "Step up with one foot and drive your body up.", "Step back down and repeat."],
  "Use a stair at home. Push through the top foot, don't jump off the bottom one.", { perSide: true });
ex("bearcrawl", "Bear Crawl", "home", "time", 30, "Shoulders, core, legs", "none", "both",
  ["Get on hands and toes with knees just off the floor.", "Crawl forward moving opposite hand and foot.", "Crawl back the other way."],
  "Keep your back flat like a table.");
ex("towelrow", "Backpack Rows", "home", "reps", 12, "Back, biceps", "none", "both",
  ["Fill a backpack with books and hold it by the handle.", "Hinge forward at the hips with a flat back.", "Pull the bag to your stomach, squeezing your shoulder blades."],
  "A great home back exercise when you have no weights.", { perSide: true });

ex("bbsquat", "Barbell Back Squat", "gym", "reps", 8, "Quads, glutes, core", "barbell", "gym",
  ["Set the bar on your upper back in a squat rack.", "Step back, feet shoulder width.", "Squat down with control, then drive up."],
  "Learn this with an empty bar first. Always use the safety arms.",
  { kid: false, alt: "gobletsquat", heavy: true });
ex("gobletsquat", "Goblet Squat", "gym", "reps", 10, "Quads, glutes", "dumbbell", "both",
  ["Hold a dumbbell vertically against your chest.", "Squat down between your knees, keeping your chest tall.", "Stand back up."],
  "The best way to learn squatting with weight.");
ex("deadlift", "Barbell Deadlift", "gym", "reps", 6, "Back, glutes, hamstrings", "barbell", "gym",
  ["Stand with the bar over the middle of your feet.", "Hinge down and grip the bar, back flat and chest up.", "Push the floor away and stand tall, then lower with control."],
  "Form is everything. Get a coach to check it before going heavy.",
  { kid: false, alt: "rdl", heavy: true });
ex("rdl", "Dumbbell Romanian Deadlift", "gym", "reps", 10, "Hamstrings, glutes", "dumbbell", "both",
  ["Hold dumbbells in front of your thighs.", "Push your hips back and slide the weights down your legs.", "Stop when you feel a hamstring stretch, then stand up."],
  "Keep a slight bend in your knees and a flat back.");
ex("bench", "Barbell Bench Press", "gym", "reps", 8, "Chest, shoulders, triceps", "barbell", "gym",
  ["Lie on the bench with eyes under the bar.", "Grip a little wider than shoulders and unrack.", "Lower to your mid chest, then press up."],
  "Always use a spotter or safety arms.",
  { kid: false, alt: "dbbench", heavy: true });
ex("dbbench", "Dumbbell Bench Press", "gym", "reps", 10, "Chest, shoulders, triceps", "dumbbell", "gym",
  ["Lie on a bench with a dumbbell in each hand.", "Lower the weights to the sides of your chest.", "Press them back up."],
  "Safer than barbell when training alone.");
ex("inclinedb", "Incline Dumbbell Press", "gym", "reps", 10, "Upper chest, shoulders", "dumbbell", "gym",
  ["Set a bench to a low incline.", "Press the dumbbells up from your upper chest.", "Lower with control."],
  "A low incline works best.");
ex("ohp", "Dumbbell Shoulder Press", "gym", "reps", 10, "Shoulders, triceps", "dumbbell", "both",
  ["Sit or stand holding dumbbells at shoulder height.", "Press them overhead.", "Lower back to your shoulders."],
  "Squeeze your core so your lower back doesn't arch.");
ex("latpull", "Lat Pulldown", "gym", "reps", 10, "Back, biceps", "cable", "gym",
  ["Sit at the machine and grab the bar a little wider than shoulders.", "Pull the bar to your upper chest.", "Let it rise slowly."],
  "Think about pulling your elbows down to your pockets.");
ex("cablerow", "Seated Cable Row", "gym", "reps", 10, "Back, biceps", "cable", "gym",
  ["Sit with feet on the platform and grab the handle.", "Pull it to your stomach, squeezing your shoulder blades.", "Straighten your arms slowly."],
  "Don't lean way back to swing the weight.");
ex("dbrow", "One-Arm Dumbbell Row", "gym", "reps", 10, "Back, biceps", "dumbbell", "both",
  ["Put one hand and knee on a bench.", "Pull the dumbbell up to your hip.", "Lower it all the way."],
  "Keep your back flat and still.", { perSide: true });
ex("pullup", "Pull-Ups", "gym", "reps", 6, "Back, biceps", "bar", "both",
  ["Hang from a bar with palms facing away.", "Pull your chest up toward the bar.", "Lower all the way down."],
  "Can't do one yet? Use the assisted machine or a band.");
ex("assistpull", "Assisted Pull-Ups", "gym", "reps", 8, "Back, biceps", "machine", "gym",
  ["Kneel or stand on the assisted pull-up machine.", "Pull up until your chin passes the bar.", "Lower slowly."],
  "More weight on the stack means more help.");
ex("legpress", "Leg Press", "gym", "reps", 12, "Quads, glutes", "machine", "gym",
  ["Sit in the machine with feet shoulder width on the platform.", "Lower the sled until your knees are about 90 degrees.", "Press back up without locking your knees."],
  "Keep your lower back pressed into the seat.");
ex("legcurl", "Leg Curl", "gym", "reps", 12, "Hamstrings", "machine", "gym",
  ["Set up on the leg curl machine.", "Curl your heels toward your glutes.", "Return slowly."],
  "Control the way back, that is where the gains are.");
ex("legext", "Leg Extension", "gym", "reps", 12, "Quads", "machine", "gym",
  ["Sit in the machine with the pad on your lower shins.", "Straighten your legs.", "Lower slowly."],
  "Use a light weight and squeeze at the top.");
ex("curl", "Dumbbell Bicep Curl", "gym", "reps", 12, "Biceps", "dumbbell", "both",
  ["Stand holding dumbbells with palms forward.", "Curl the weights up toward your shoulders.", "Lower slowly."],
  "Keep your elbows pinned at your sides, no swinging.");
ex("hammer", "Hammer Curl", "gym", "reps", 12, "Biceps, forearms", "dumbbell", "both",
  ["Hold dumbbells with palms facing each other.", "Curl up keeping that grip.", "Lower slowly."],
  "Great for forearms, which helps boxing too.");
ex("pushdown", "Tricep Pushdown", "gym", "reps", 12, "Triceps", "cable", "gym",
  ["Stand at the cable with a rope or bar.", "Push down until your arms are straight.", "Let it rise until your elbows are at 90 degrees."],
  "Elbows stay glued to your sides.");
ex("latraise", "Lateral Raise", "gym", "reps", 12, "Side shoulders", "dumbbell", "both",
  ["Hold light dumbbells at your sides.", "Raise them out to the sides to shoulder height.", "Lower slowly."],
  "Light weight, slow reps. Lead with your elbows.");
ex("facepull", "Face Pull", "gym", "reps", 15, "Rear shoulders, upper back", "cable", "gym",
  ["Set a rope at face height on the cable.", "Pull it toward your face, pulling the ends apart.", "Return slowly."],
  "Awesome for posture and healthy shoulders.");
ex("hipthrust", "Hip Thrust", "gym", "reps", 10, "Glutes", "bench", "gym",
  ["Sit with your upper back against a bench and a weight on your hips.", "Drive your hips up until your body is flat like a table.", "Lower with control."],
  "Tuck your chin and squeeze your glutes hard at the top.");
ex("treadwalk", "Incline Treadmill Walk", "gym", "time", 300, "Legs, cardio", "treadmill", "gym",
  ["Set the treadmill to a comfortable walking speed.", "Raise the incline.", "Walk without holding the rails."],
  "A low impact way to build endurance.");

ex("plank", "Plank", "core", "time", 30, "Core, shoulders", "none", "both",
  ["Rest on your forearms and toes.", "Keep your body in a straight line.", "Squeeze your glutes and stomach and hold."],
  "Don't let your hips sag or point up.");
ex("sideplank", "Side Plank", "core", "time", 20, "Obliques, core", "none", "both",
  ["Lie on your side and prop up on your elbow.", "Lift your hips so your body is straight.", "Hold, then switch sides."],
  "Drop your bottom knee to make it easier.", { perSide: true });
ex("deadbug", "Dead Bug", "core", "reps", 10, "Deep core", "none", "both",
  ["Lie on your back with arms up and knees bent at 90 degrees.", "Lower the opposite arm and leg toward the floor.", "Return and switch sides."],
  "Keep your lower back pressed into the floor the whole time.");
ex("birddog", "Bird Dog", "core", "reps", 10, "Core, lower back", "none", "both",
  ["Start on hands and knees.", "Reach one arm forward and the opposite leg back.", "Hold for a second and switch."],
  "Move slowly, like balancing a cup on your back.");
ex("climbers", "Mountain Climbers", "core", "time", 30, "Core, cardio", "none", "both",
  ["Start in a high plank.", "Drive one knee toward your chest, then switch fast.", "Keep your hips low."],
  "Slow it down to focus on the core.");
ex("russian", "Russian Twists", "core", "reps", 20, "Obliques", "none", "both",
  ["Sit with knees bent and lean back a little.", "Twist your upper body side to side.", "Touch the floor next to each hip."],
  "Keep your feet down to make it easier.");
ex("bicycle", "Bicycle Crunches", "core", "reps", 20, "Abs, obliques", "none", "both",
  ["Lie on your back with hands behind your head.", "Bring your elbow toward the opposite knee while the other leg straightens.", "Switch sides in a pedaling motion."],
  "Don't pull on your neck.");
ex("legraise", "Lying Leg Raises", "core", "reps", 12, "Lower abs", "none", "both",
  ["Lie flat with legs straight.", "Lift your legs up to 90 degrees.", "Lower slowly without touching the floor."],
  "Put your hands under your hips for support.");
ex("hollow", "Hollow Hold", "core", "time", 20, "Core", "none", "both",
  ["Lie on your back with arms overhead.", "Lift your shoulders and legs off the floor.", "Hold a banana shape."],
  "Bend your knees to make it easier.");
ex("flutter", "Flutter Kicks", "core", "time", 30, "Lower abs, hip flexors", "none", "both",
  ["Lie on your back with legs straight and slightly lifted.", "Kick your legs up and down in small fast movements.", "Keep your lower back down."],
  "Smaller kicks are fine.");
ex("crunch", "Crunches", "core", "reps", 15, "Abs", "none", "both",
  ["Lie on your back with knees bent.", "Curl your shoulders off the floor.", "Lower slowly."],
  "Look at the ceiling, not your knees.");
ex("vup", "V-Ups", "core", "reps", 10, "Abs", "none", "both",
  ["Lie flat with arms overhead.", "Lift your legs and upper body at the same time to make a V.", "Lower with control."],
  "Bend your knees for tuck-ups if these are too hard.");

ex("burpee", "Burpees", "cardio", "reps", 8, "Full body, cardio", "none", "both",
  ["Squat down and put your hands on the floor.", "Jump your feet back to a plank, then jump them back in.", "Jump up with arms overhead."],
  "Step back instead of jumping to make it easier.");
ex("jumprope", "Jump Rope", "cardio", "time", 60, "Calves, cardio", "rope", "both",
  ["Hold the handles at hip height.", "Turn the rope with your wrists.", "Hop just high enough to clear it."],
  "No rope? Do the motion without one.");
ex("skaters", "Skater Hops", "cardio", "time", 30, "Legs, balance, cardio", "none", "both",
  ["Jump sideways from one foot to the other.", "Swing your arms like a speed skater.", "Land softly with a bent knee."],
  "Step side to side if jumping is too much.");
ex("sprintplace", "Sprint in Place", "cardio", "time", 20, "Legs, cardio", "none", "both",
  ["Run in place as fast as you can.", "Pump your arms hard.", "Stay on the balls of your feet."],
  "All out effort, then rest.");
ex("starjump", "Star Jumps", "cardio", "reps", 10, "Full body, power", "none", "both",
  ["Squat down a little.", "Jump up and spread your arms and legs like a star.", "Land softly with feet together."],
  "Kids love this one.");
ex("plankjacks", "Plank Jacks", "cardio", "time", 30, "Core, cardio", "none", "both",
  ["Start in a high plank.", "Jump your feet out wide and back in.", "Keep your hips level."],
  "Step one foot out at a time to make it easier.");

ex("stance", "Boxing Stance and Guard", "boxoff", "time", 60, "Balance, footwork", "none", "both",
  ["Stand with feet shoulder width, lead foot forward (left foot for right-handers).", "Turn your body slightly sideways and bend your knees a little.", "Hands up by your cheeks, elbows tucked, chin down."],
  "Everything in boxing starts from a good stance. Practice moving forward and back without crossing your feet.", { noScale: true });
ex("jab", "Jab (1)", "boxoff", "time", 45, "Shoulders, speed", "none", "both",
  ["From your stance, snap your lead hand straight out.", "Turn your fist so the palm faces down at the end.", "Bring it straight back to your face."],
  "Fast out, fast back. The jab sets up everything else.", { cue: "1" });
ex("cross", "Cross (2)", "boxoff", "time", 45, "Shoulders, core, power", "none", "both",
  ["Throw your rear hand straight out.", "Pivot your back foot and rotate your hips.", "Return to guard."],
  "The power comes from your legs and hips, not just your arm.", { cue: "2" });
ex("leadhook", "Lead Hook (3)", "boxoff", "time", 45, "Shoulders, core", "none", "both",
  ["Bend your lead arm to about 90 degrees.", "Pivot your lead foot and rotate your body to swing the punch across.", "Keep your other hand on your face."],
  "Your arm stays locked at 90 degrees, your body turns.", { cue: "3" });
ex("rearhook", "Rear Hook (4)", "boxoff", "time", 45, "Shoulders, core", "none", "both",
  ["Bend your rear arm to about 90 degrees.", "Rotate your hips and pivot your back foot.", "Swing across and return to guard."],
  "Shorter and tighter is better.", { cue: "4" });
ex("leadupper", "Lead Uppercut (5)", "boxoff", "time", 45, "Shoulders, legs", "none", "both",
  ["Dip slightly to your lead side.", "Drive up from your legs and bring your lead fist up under the target.", "Return to guard."],
  "Don't drop your hand low before throwing.", { cue: "5" });
ex("rearupper", "Rear Uppercut (6)", "boxoff", "time", 45, "Shoulders, legs", "none", "both",
  ["Dip slightly to your rear side.", "Drive up with your legs and rotate your hips.", "Bring the rear fist up and return to guard."],
  "Great after a slip to the rear side.", { cue: "6" });
ex("onetwo", "1-2 Combo", "boxoff", "time", 60, "Speed, coordination", "none", "both",
  ["Throw a jab.", "Follow straight away with a cross.", "Return to guard and reset."],
  "The most important combo in boxing.", { cue: "1-2" });
ex("onetwothree", "1-2-3 Combo", "boxoff", "time", 60, "Speed, coordination", "none", "both",
  ["Jab.", "Cross.", "Lead hook, then back to guard."],
  "Let the rotation of the cross load up the hook.", { cue: "1-2-3" });
ex("doublejab", "Double Jab Cross", "boxoff", "time", 60, "Speed, footwork", "none", "both",
  ["Jab once while stepping forward.", "Jab again.", "Finish with a cross."],
  "Step in with the first jab to close distance.", { cue: "1-1-2" });
ex("bodyjab", "Jab to the Body", "boxoff", "time", 45, "Legs, level change", "none", "both",
  ["Bend your knees to lower your level.", "Jab to stomach height.", "Come back up into your stance."],
  "Bend your legs, not your back.", { cue: "1 body" });
ex("combo1232", "1-2-3-2 Combo", "boxoff", "time", 60, "Coordination, power", "none", "both",
  ["Jab, cross.", "Lead hook.", "Cross again and reset."],
  "Stay balanced and don't lean forward.", { cue: "1-2-3-2" });
ex("shadowbox", "Shadowboxing Round", "boxoff", "time", 180, "Full body, cardio", "none", "both",
  ["Get in your stance and move around.", "Throw punches and combos at an imaginary opponent.", "Mix in footwork and head movement."],
  "Picture a real opponent. Keep your hands up the whole time.");
ex("bagwork", "Heavy Bag Round", "boxoff", "time", 180, "Power, cardio", "bag", "gym",
  ["Wrap your hands and put on gloves.", "Circle the bag and throw combos.", "Move after every combo, don't just stand there."],
  "Always wear wraps and gloves on a bag.");
ex("speedpunch", "Speed Punches", "boxoff", "time", 20, "Shoulders, speed", "none", "both",
  ["Stand square facing forward.", "Throw fast straight punches non stop.", "Keep them light and quick."],
  "Burns the shoulders, keep going.");

ex("slip", "Slips", "boxdef", "time", 45, "Core, reflexes", "none", "both",
  ["From your stance, bend your knees slightly and shift your head just outside an imaginary jab.", "Slip to the other side for a cross.", "Return to the middle."],
  "Small movements. Move your head only a few inches.", { cue: "Slip" });
ex("roll", "Roll (Bob and Weave)", "boxdef", "time", 45, "Legs, core", "none", "both",
  ["Bend your knees and dip under an imaginary hook.", "Move in a U shape to the other side.", "Come up with your hands still up."],
  "Bend your legs, not your waist.", { cue: "Roll" });
ex("parry", "Parry", "boxdef", "time", 45, "Reflexes, hands", "none", "both",
  ["From guard, use your rear hand to tap an incoming jab to the side.", "Keep the movement small, close to your face.", "Return the hand to guard right away."],
  "Don't reach out for the punch, let it come to you.", { cue: "Parry" });
ex("block", "High Guard Block", "boxdef", "time", 45, "Arms, core", "none", "both",
  ["Bring both gloves up to your forehead.", "Tuck your elbows to cover your body.", "Absorb the punch through your stance."],
  "Keep your eyes open and on the opponent.", { cue: "Block" });
ex("shoulderroll", "Shoulder Roll", "boxdef", "time", 45, "Shoulders, core", "none", "both",
  ["Turn your lead shoulder up toward your chin.", "Rotate away from an incoming cross so it rolls off your shoulder.", "Come back with a counter cross."],
  "An advanced move. Get your slips and blocks solid first.", { cue: "Roll the shoulder" });
ex("pullback", "Pull Back", "boxdef", "time", 45, "Core, balance", "none", "both",
  ["Shift your weight to your back foot.", "Lean your head back just out of range.", "Come forward with a counter."],
  "Don't lean too far or you lose balance.", { cue: "Pull" });
ex("catchcounter", "Catch and Counter", "boxdef", "time", 60, "Reflexes, timing", "none", "both",
  ["Catch an imaginary jab in your rear glove.", "Fire your own jab right back.", "Follow with a cross."],
  "Defense into offense, that is real boxing.", { cue: "Catch, 1-2" });
ex("pivot", "Pivots", "boxdef", "time", 45, "Footwork", "none", "both",
  ["In your stance, keep your lead foot planted.", "Swing your back foot around to turn your whole body.", "Stay ready with hands up."],
  "Pivots get you off the ropes and out of corners.", { cue: "Pivot" });
ex("inout", "In and Out Footwork", "boxdef", "time", 45, "Footwork, legs", "none", "both",
  ["Push off your back foot to step forward, then bring the back foot up.", "Push off your front foot to step back.", "Never cross your feet."],
  "Light steps, like the floor is hot.");
ex("lateral", "Lateral Footwork", "boxdef", "time", 45, "Footwork, legs", "none", "both",
  ["To move left, step with the left foot first.", "To move right, step with the right foot first.", "Keep your stance the same width."],
  "The foot closest to where you are going moves first.");
ex("defshadow", "Defensive Shadowboxing", "boxdef", "time", 120, "Full body, reflexes", "none", "both",
  ["Move around in your stance.", "Imagine punches coming and slip, roll, block and parry.", "Throw a counter after each defensive move."],
  "Say the punches out loud to make it real.");

ex("hamstretch", "Hamstring Stretch", "stretch", "time", 30, "Hamstrings", "none", "both",
  ["Sit with one leg straight and the other bent in.", "Reach toward the toes of the straight leg.", "Hold and breathe, then switch."],
  "Reach from your hips, not by rounding your back.", { perSide: true, noScale: true });
ex("quadstretch", "Standing Quad Stretch", "stretch", "time", 30, "Quads", "none", "both",
  ["Stand and hold a wall for balance.", "Pull one heel toward your glutes.", "Keep knees together and hold, then switch."],
  "Squeeze your glute to feel it more.", { perSide: true, noScale: true });
ex("hipflexor", "Hip Flexor Stretch", "stretch", "time", 30, "Hip flexors", "none", "both",
  ["Kneel in a lunge with your back knee on the floor.", "Push your hips gently forward.", "Hold, then switch sides."],
  "Super helpful if you sit a lot at school.", { perSide: true, noScale: true });
ex("butterfly", "Butterfly Stretch", "stretch", "time", 40, "Inner thighs, hips", "none", "both",
  ["Sit with the soles of your feet together.", "Hold your feet and let your knees drop toward the floor.", "Sit tall and hold."],
  "Gently press your knees with your elbows for more stretch.", { noScale: true });
ex("childpose", "Child's Pose", "stretch", "time", 40, "Back, hips", "none", "both",
  ["Kneel and sit back on your heels.", "Reach your arms forward on the floor.", "Rest your forehead down and breathe deep."],
  "A great relaxing stretch to end any workout.", { noScale: true });
ex("cobra", "Cobra Stretch", "stretch", "time", 30, "Abs, lower back", "none", "both",
  ["Lie face down with hands under your shoulders.", "Gently push your chest up, keeping hips on the floor.", "Hold and breathe."],
  "Only go as high as feels comfortable.", { noScale: true });
ex("catcow", "Cat-Cow", "stretch", "time", 40, "Spine", "none", "both",
  ["Start on hands and knees.", "Arch your back up like a cat and tuck your chin.", "Then drop your belly and look up. Keep switching slowly."],
  "Move with your breathing.", { noScale: true });
ex("figure4", "Figure-4 Glute Stretch", "stretch", "time", 30, "Glutes, hips", "none", "both",
  ["Lie on your back and cross one ankle over the other knee.", "Pull the bottom leg toward your chest.", "Hold, then switch."],
  "Relax your head and shoulders on the floor.", { perSide: true, noScale: true });
ex("chest", "Doorway Chest Stretch", "stretch", "time", 30, "Chest, shoulders", "wall", "both",
  ["Put your forearm on a doorframe or wall at shoulder height.", "Step forward and turn away gently.", "Hold, then switch."],
  "Great for boxers and anyone who does push-ups.", { perSide: true, noScale: true });
ex("tricepstretch", "Overhead Triceps Stretch", "stretch", "time", 25, "Triceps, shoulders", "none", "both",
  ["Reach one arm overhead and bend the elbow.", "Use the other hand to gently push the elbow back.", "Hold, then switch."],
  "Keep your head up, don't push it forward.", { perSide: true, noScale: true });
ex("crossbody", "Cross-Body Shoulder Stretch", "stretch", "time", 25, "Shoulders", "none", "both",
  ["Bring one arm straight across your chest.", "Hold it with the other arm.", "Hold, then switch."],
  "Keep the shoulder down.", { perSide: true, noScale: true });
ex("calfstretch", "Wall Calf Stretch", "stretch", "time", 30, "Calves", "wall", "both",
  ["Put your hands on a wall and step one foot back.", "Keep the back heel down and leg straight.", "Lean in and hold, then switch."],
  "Bend the back knee to stretch the lower calf.", { perSide: true, noScale: true });
ex("neck", "Neck Stretch", "stretch", "time", 20, "Neck", "none", "both",
  ["Sit or stand tall.", "Gently tilt your ear toward your shoulder.", "Hold, then switch."],
  "Never force it, gentle only.", { perSide: true, noScale: true });
ex("twist", "Seated Spinal Twist", "stretch", "time", 30, "Spine, glutes", "none", "both",
  ["Sit with legs straight and cross one foot over the other knee.", "Twist toward the bent knee, using your elbow against it.", "Hold, then switch."],
  "Sit tall as you twist.", { perSide: true, noScale: true });
ex("downdog", "Downward Dog", "stretch", "time", 30, "Hamstrings, calves, shoulders", "none", "both",
  ["Start in a plank and push your hips up and back.", "Make an upside down V shape.", "Press your heels toward the floor and hold."],
  "Bend your knees if your hamstrings are tight.", { noScale: true });
ex("frog", "Frog Stretch", "stretch", "time", 40, "Inner thighs, hips", "none", "both",
  ["Get on hands and knees and slide your knees out wide.", "Keep your ankles in line with your knees.", "Gently rock your hips back and hold."],
  "Go slow, this one is intense.", { noScale: true });
ex("pancake", "Wide Leg Forward Fold", "stretch", "time", 40, "Hamstrings, inner thighs", "none", "both",
  ["Sit with legs spread wide.", "Walk your hands forward between your legs.", "Hold and breathe."],
  "Work toward the splits over time.", { noScale: true });

var exById = {};
exList.forEach(function (e) { exById[e.id] = e; });

var programs = [
  { id: "home_full", name: "Beginner Full Body", cat: "home", level: 1, desc: "A simple full body workout with no equipment. Perfect first workout.", warm: true, cool: true, sets: 2,
    items: ["squat", "kneepushup", "bridge", "revlunge", "superman", "plank"] },
  { id: "home_pushup", name: "Push-Up Builder", cat: "home", level: 1, desc: "Build up to more and better push-ups.", warm: true, cool: true,
    items: ["inclinepushup", "kneepushup", "pushup", "pikepushup", "chairdip", "plank"] },
  { id: "home_legs", name: "Leg Day at Home", cat: "home", level: 2, desc: "Strong legs without a gym.", warm: true, cool: true,
    items: ["squat", "revlunge", "splitsquat", "slbridge", "wallsit", "calfraise", "jumpsquat"] },
  { id: "home_upper", name: "Upper Body at Home", cat: "home", level: 2, desc: "Chest, shoulders, arms and back with what you have.", warm: true, cool: true,
    items: ["pushup", "towelrow", "pikepushup", "diamondpushup", "chairdip", "superman"] },
  { id: "home_strong", name: "Home Strength Challenge", cat: "home", level: 3, desc: "A tough bodyweight session for experienced trainers.", warm: true, cool: true, sets: 4,
    items: ["diamondpushup", "splitsquat", "pikepushup", "jumpsquat", "slbridge", "bearcrawl", "vup"] },
  { id: "seven", name: "Quick 7-Minute Workout", cat: "cardio", level: 1, desc: "Short on time? This hits everything fast.", warm: false, cool: false, sets: 1, circuit: true, work: 30, rest: 10,
    items: ["jacks", "wallsit", "pushup", "crunch", "stepup", "squat", "chairdip", "plank", "highknees", "lunge", "climbers", "sideplank"] },
  { id: "hiit", name: "No-Equipment HIIT", cat: "cardio", level: 2, desc: "Get your heart pumping with intervals.", warm: true, cool: true, sets: 3, circuit: true, work: 30, rest: 15,
    items: ["burpee", "highknees", "jumpsquat", "climbers", "skaters", "plankjacks"] },
  { id: "cardio_easy", name: "Easy Cardio Blast", cat: "cardio", level: 1, desc: "Fun, low pressure cardio for any age.", warm: true, cool: true, sets: 2, circuit: true, work: 30, rest: 20,
    items: ["jacks", "highknees", "starjump", "buttkicks", "skaters"] },
  { id: "kids_fun", name: "Kids Fun Fitness", cat: "home", level: 1, desc: "Animal walks, jumping and games. Made for younger kids.", warm: false, cool: true, sets: 2, circuit: true, work: 25, rest: 20, ages: ["kid"],
    items: ["jacks", "bearcrawl", "starjump", "squat", "highknees", "plank", "skaters"] },
  { id: "gentle", name: "Gentle Strength", cat: "home", level: 1, desc: "Joint friendly strength and balance. Great for 50+ or coming back from a break.", warm: true, cool: true, sets: 2,
    items: ["squat", "inclinepushup", "bridge", "stepup", "calfraise", "birddog", "deadbug"] },
  { id: "gym_a", name: "Gym Full Body A", cat: "gym", level: 2, desc: "Squat, push and pull. Do A and B on different days.", warm: true, cool: true, sets: 3,
    items: ["bbsquat", "dbbench", "cablerow", "ohp", "plank"] },
  { id: "gym_b", name: "Gym Full Body B", cat: "gym", level: 2, desc: "Hinge, press and pull. Pairs with Full Body A.", warm: true, cool: true, sets: 3,
    items: ["rdl", "inclinedb", "latpull", "goblet_lunge", "facepull", "deadbug"] },
  { id: "gym_teen", name: "Gym Starter (Learn the Lifts)", cat: "gym", level: 1, desc: "Learn the main gym moves with light weights. Great for teens and first timers.", warm: true, cool: true, sets: 2,
    items: ["gobletsquat", "dbbench", "assistpull", "rdl", "legpress", "plank"] },
  { id: "gym_push", name: "Push Day", cat: "gym", level: 2, desc: "Chest, shoulders and triceps.", warm: true, cool: true, sets: 3,
    items: ["bench", "inclinedb", "ohp", "latraise", "pushdown", "pushup"] },
  { id: "gym_pull", name: "Pull Day", cat: "gym", level: 2, desc: "Back and biceps.", warm: true, cool: true, sets: 3,
    items: ["pullup", "latpull", "cablerow", "dbrow", "facepull", "hammer", "curl"] },
  { id: "gym_legs", name: "Leg Day (Gym)", cat: "gym", level: 2, desc: "Quads, hamstrings, glutes and calves.", warm: true, cool: true, sets: 3,
    items: ["bbsquat", "rdl", "legpress", "legcurl", "legext", "hipthrust", "calfraise"] },
  { id: "gym_strength", name: "Strength Builder", cat: "gym", level: 3, desc: "Heavy compound lifts for advanced lifters.", warm: true, cool: true, sets: 4,
    items: ["bbsquat", "bench", "deadlift", "pullup", "ohp"] },
  { id: "core_crush", name: "Core Crusher", cat: "core", level: 2, desc: "Abs, obliques and deep core.", warm: false, cool: true, sets: 3,
    items: ["plank", "deadbug", "bicycle", "russian", "legraise", "sideplank", "hollow"] },
  { id: "core_quick", name: "Abs in 5", cat: "core", level: 1, desc: "A quick ab finisher.", warm: false, cool: false, sets: 1, circuit: true, work: 40, rest: 15,
    items: ["crunch", "bicycle", "flutter", "climbers", "plank"] },
  { id: "core_back", name: "Strong Back and Core", cat: "core", level: 1, desc: "Protect your back and improve posture.", warm: false, cool: true, sets: 2,
    items: ["birddog", "deadbug", "superman", "bridge", "sideplank", "plank"] },
  { id: "box_basics", name: "Boxing Basics: The 6 Punches", cat: "boxoff", level: 1, desc: "Learn stance and every punch, one at a time.", warm: true, cool: true, sets: 1,
    items: ["stance", "jab", "cross", "leadhook", "rearhook", "leadupper", "rearupper", "shadowbox"] },
  { id: "box_combos", name: "Combo Power", cat: "boxoff", level: 2, desc: "Put punches together into real combinations.", warm: true, cool: true, sets: 2,
    items: ["onetwo", "onetwothree", "doublejab", "bodyjab", "combo1232", "speedpunch", "shadowbox"] },
  { id: "box_bag", name: "Heavy Bag Rounds", cat: "boxoff", level: 2, desc: "Rounds on the bag like a real boxing gym.", warm: true, cool: true, sets: 1, circuit: true, rest: 60,
    items: ["bagwork", "bagwork", "bagwork", "bagwork", "speedpunch"] },
  { id: "box_cond", name: "Boxer Conditioning", cat: "boxoff", level: 3, desc: "The fitness side of boxing. Tough!", warm: true, cool: true, sets: 3, circuit: true, work: 40, rest: 15,
    items: ["jumprope", "speedpunch", "burpee", "climbers", "shadowbox", "russian"] },
  { id: "def_basics", name: "Defense Fundamentals", cat: "boxdef", level: 1, desc: "Block, parry, slip and roll.", warm: true, cool: true, sets: 2,
    items: ["stance", "block", "parry", "slip", "roll", "pullback", "defshadow"] },
  { id: "def_counter", name: "Slip and Counter", cat: "boxdef", level: 2, desc: "Defend and fire right back.", warm: true, cool: true, sets: 2,
    items: ["slip", "catchcounter", "roll", "shoulderroll", "defshadow"] },
  { id: "def_foot", name: "Footwork Drills", cat: "boxdef", level: 1, desc: "Move like a boxer.", warm: true, cool: true, sets: 2,
    items: ["stance", "inout", "lateral", "pivot", "jumprope", "shadowbox"] },
  { id: "box_full", name: "Full Boxing Session", cat: "boxoff", level: 2, desc: "Offense, defense, footwork and conditioning together.", warm: true, cool: true, sets: 1,
    items: ["jumprope", "inout", "onetwo", "onetwothree", "slip", "roll", "catchcounter", "shadowbox", "defshadow", "plank"] },
  { id: "str_morning", name: "Morning Mobility", cat: "stretch", level: 1, desc: "Wake up your body in 8 minutes.", warm: false, cool: false, sets: 1,
    items: ["catcow", "wgs", "downdog", "hipflexor", "twist", "neck"] },
  { id: "str_cool", name: "Post-Workout Cooldown", cat: "stretch", level: 1, desc: "Stretch everything after training.", warm: false, cool: false, sets: 1,
    items: ["hamstretch", "quadstretch", "hipflexor", "figure4", "chest", "crossbody", "childpose"] },
  { id: "str_full", name: "Full Body Flexibility", cat: "stretch", level: 2, desc: "A long stretch session to get more flexible.", warm: false, cool: false, sets: 1,
    items: ["catcow", "downdog", "hamstretch", "butterfly", "frog", "pancake", "hipflexor", "figure4", "twist", "cobra", "chest", "tricepstretch", "childpose"] },
  { id: "str_bed", name: "Bedtime Stretch", cat: "stretch", level: 1, desc: "Relax and get ready for good sleep.", warm: false, cool: false, sets: 1,
    items: ["childpose", "catcow", "figure4", "twist", "butterfly", "neck"] },
  { id: "str_hips", name: "Hip Opener", cat: "stretch", level: 2, desc: "Loosen tight hips for kicks, squats and splits.", warm: false, cool: false, sets: 1,
    items: ["hipcircles", "hipflexor", "butterfly", "frog", "figure4", "pancake"] },
  { id: "str_upper", name: "Shoulders and Upper Back", cat: "stretch", level: 1, desc: "Great for boxers and people at a desk or phone a lot.", warm: false, cool: false, sets: 1,
    items: ["armcircles", "neck", "crossbody", "tricepstretch", "chest", "catcow", "childpose"] }
];

ex("goblet_lunge", "Dumbbell Reverse Lunge", "gym", "reps", 10, "Glutes, quads", "dumbbell", "both",
  ["Hold a dumbbell in each hand.", "Step back and lower your back knee toward the floor.", "Push back up through your front heel."],
  "Keep your chest up and core tight.", { perSide: true });
exById.goblet_lunge = exList[exList.length - 1];

var warmSet = ["jacks", "armcircles", "hipcircles", "highknees", "inchworm"];
var boxWarmSet = ["jumprope", "armcircles", "torsotwist", "shadowwarm"];
var coolSet = ["hamstretch", "quadstretch", "childpose"];
var boxCoolSet = ["crossbody", "chest", "childpose"];

var combos = {
  1: ["1", "2", "1-2", "1-1", "3", "1-1-2"],
  2: ["1-2", "1-2-3", "1-1-2", "2-3-2", "1-6", "3-2", "1-2-5", "1 body, 2", "1-2-3-2", "Slip, 2", "Roll, 3-2"],
  3: ["1-2-3-2", "1-6-3-2", "1-2-5-2", "3-3-2", "Slip, slip, 2-3-2", "1-2, roll, 3-2", "2-3-4", "1-2-3 body, 3", "Parry, 2-3", "5-4-3-2", "1-1-2, pivot", "Catch, 1-2-3-2"]
};

var tips = [
  { t: "Always warm up", b: "5 minutes of light movement gets your muscles warm and lowers your chance of getting hurt.", a: "all" },
  { t: "Form before weight", b: "Do the move right with light weight or bodyweight first. Add weight only when your form stays good on every rep.", a: "all" },
  { t: "Sleep is training", b: "Your muscles grow and recover while you sleep. Teens need about 8 to 10 hours, adults 7 to 9.", a: "all" },
  { t: "Drink water", b: "Drink water before, during and after training, especially when it's hot.", a: "all" },
  { t: "Eat real food", b: "Regular meals with protein (eggs, chicken, beans, yogurt), fruits, veggies and carbs give you energy to train. Don't skip meals to train harder.", a: "all" },
  { t: "Rest days count", b: "Take at least 1 or 2 rest days a week. Light walking or stretching on rest days is fine.", a: "all" },
  { t: "Sore vs hurt", b: "Being a bit sore a day or two later is normal. Sharp pain, joint pain or pain that gets worse is not. Stop and tell an adult or see a doctor.", a: "all" },
  { t: "Progress slowly", b: "Add a couple of reps, a few seconds or a little weight each week. Small steps add up fast.", a: "all" },
  { t: "Lifting as a teen is safe", b: "Strength training is safe and great for teens when you use good form and sensible weights. Ask a coach or trainer to check your form on big lifts like squats, bench and deadlifts.", a: "teen" },
  { t: "Don't max out to show off", b: "Trying your heaviest lift ever with friends watching is how people get hurt. Train with weights you can lift for at least 6 good reps.", a: "teen" },
  { t: "Kids: play is training", b: "For kids, running, jumping, climbing and sports are the best fitness. Bodyweight moves are perfect. No heavy weights needed.", a: "kid" },
  { t: "Kids: train with an adult", b: "Have a parent or coach around when you work out so they can help and keep it safe.", a: "kid" },
  { t: "50+: balance matters", b: "Add balance moves like standing on one leg near a wall. Strength training helps keep bones and muscles strong as you age.", a: "senior" },
  { t: "50+: check with your doctor", b: "If you have heart, joint or other health conditions, check with your doctor before starting a new program.", a: "senior" },
  { t: "Boxing: wrap your hands", b: "Always use hand wraps and gloves when hitting a bag or pads. Your hands have lots of small bones.", a: "box" },
  { t: "Boxing: no sparring without a coach", b: "Only spar with a coach watching, with headgear, mouthguard and proper gloves. Shadowboxing and bag work are safe to do alone.", a: "box" },
  { t: "Boxing: chin down, hands up", b: "Most mistakes come from dropping your hands after a punch. Always bring your hand straight back to your face.", a: "box" },
  { t: "Everyone can train", b: "Boys and girls train the same way. Pick the goals you care about and the workouts you enjoy.", a: "all" }
];

var badgeList = [
  { id: "first", name: "First Step", icon: "👟", desc: "Finish your first workout" },
  { id: "w5", name: "Getting Going", icon: "⭐", desc: "Finish 5 workouts" },
  { id: "w10", name: "Dedicated", icon: "🌟", desc: "Finish 10 workouts" },
  { id: "w25", name: "Machine", icon: "🤖", desc: "Finish 25 workouts" },
  { id: "w50", name: "Legend", icon: "🏆", desc: "Finish 50 workouts" },
  { id: "w100", name: "Unstoppable", icon: "👑", desc: "Finish 100 workouts" },
  { id: "s3", name: "On Fire", icon: "🔥", desc: "3 day streak" },
  { id: "s7", name: "Week Warrior", icon: "📅", desc: "7 day streak" },
  { id: "s30", name: "Iron Will", icon: "💎", desc: "30 day streak" },
  { id: "boxer", name: "Boxer", icon: "🥊", desc: "5 boxing offense workouts" },
  { id: "wall", name: "The Wall", icon: "🛡️", desc: "5 boxing defense workouts" },
  { id: "flex", name: "Flexible", icon: "🧘", desc: "5 stretching sessions" },
  { id: "gymrat", name: "Gym Rat", icon: "🏋️", desc: "5 gym workouts" },
  { id: "homehero", name: "Home Hero", icon: "🏠", desc: "5 home workouts" },
  { id: "core", name: "Core of Steel", icon: "🎯", desc: "5 core workouts" },
  { id: "hiit", name: "Heart Pumper", icon: "⚡", desc: "5 cardio workouts" },
  { id: "early", name: "Early Bird", icon: "🌅", desc: "Train before 8 AM" },
  { id: "night", name: "Night Owl", icon: "🦉", desc: "Train after 9 PM" },
  { id: "m300", name: "5 Hours In", icon: "⏱️", desc: "Train 300 total minutes" },
  { id: "m1000", name: "Time Lord", icon: "⌛", desc: "Train 1000 total minutes" },
  { id: "allround", name: "All-Rounder", icon: "🌈", desc: "Do a workout in every category" },
  { id: "builder", name: "Architect", icon: "🛠️", desc: "Create your own workout" },
  { id: "pr", name: "Record Breaker", icon: "📈", desc: "Log a personal record" },
  { id: "combo", name: "Combo King", icon: "👊", desc: "Finish a combo caller session" }
];

var recordTypes = [
  { id: "maxpush", name: "Max Push-Ups", unit: "reps" },
  { id: "maxsquat", name: "Max Squats (no stop)", unit: "reps" },
  { id: "plank", name: "Longest Plank", unit: "sec" },
  { id: "pullup", name: "Max Pull-Ups", unit: "reps" },
  { id: "wallsit", name: "Longest Wall Sit", unit: "sec" },
  { id: "rope", name: "Jump Rope Skips (1 min)", unit: "skips" },
  { id: "mile", name: "Mile Run", unit: "min" },
  { id: "bench", name: "Bench Press", unit: "lb" },
  { id: "squat", name: "Squat", unit: "lb" },
  { id: "deadlift", name: "Deadlift", unit: "lb" },
  { id: "punches", name: "Punches in 30 sec", unit: "punches" },
  { id: "reach", name: "Sit and Reach", unit: "in" }
];

var quotes = [
  "Small steps every day.",
  "You don't have to be great to start, but you have to start to be great.",
  "Sweat now, shine later.",
  "Consistency beats intensity.",
  "Hands up, chin down, keep moving.",
  "Your only competition is who you were yesterday.",
  "Rest if you must, but don't quit.",
  "Strong is built one rep at a time.",
  "Discipline is choosing what you want most over what you want now.",
  "Train hard, stay humble."
];
