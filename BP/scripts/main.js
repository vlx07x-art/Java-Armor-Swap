
import { world, system } from "@minecraft/server";

const previousEquipment = new Map();
const reportedErrors = new Set();

const slots = ["head", "chest", "legs", "feet"];

function getEquipment(player) {
    const equipment = player.getComponent("minecraft:equippable");

    if (!equipment) {
        throw new Error("Could not access player equipment.");
    }

    return slots.map(slot => {
        const item = equipment.getEquipment(slot);
        return item ? item.typeId : "empty";
    });
}

// Confirm that the script has started.
system.run(() => {
    world.sendMessage(
        "§a[Java Armor Swap] Script loaded successfully!"
    );
});

// Check equipment every game tick.
system.runInterval(() => {
    for (const player of world.getAllPlayers()) {
        try {
            const current = getEquipment(player);
            const previous = previousEquipment.get(player.id);

            if (previous === undefined) {
                previousEquipment.set(player.id, current);
                continue;
            }

            const changed = current.some(
                (item, index) => item !== previous[index]
            );

            if (changed) {
                try {
                    player.playAnimation(
                        "animation.player.armor_equip"
                    );
                } catch (error) {
                    player.sendMessage(
                        "§c[Armor Swap] Animation error: " +
                        String(error)
                    );
                    console.warn(String(error));
                }
            }

            previousEquipment.set(player.id, current);

        } catch (error) {
            if (!reportedErrors.has(player.id)) {
                reportedErrors.add(player.id);
                player.sendMessage(
                    "§c[Armor Swap] Equipment error: " +
                    String(error)
                );
            }

            console.warn("Armor Swap: " + String(error));
        }
    }
}, 1);

world.afterEvents.playerLeave.subscribe(event => {
    previousEquipment.delete(event.playerId);
    reportedErrors.delete(event.playerId);
});
