package bd.bhoot;
import java.nio.file.*;
import java.io.IOException;
import java.util.*;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootApplication
@RestController
@RequestMapping("/api/saves")
public class Game {
    public static void main(String[] args) { SpringApplication.run(Game.class,args); }
    public record Room(int theme, int outfit, int rug, int shelf, int bond) {
        boolean valid() {
            return theme >= 0 && theme < 4 && outfit >= 0 && outfit < 5
                && bond >= 0 && bond <= 100 && rug >= 0 && rug < 4 && shelf >= 0 && shelf < 4;
        }
    }
    public record City(Integer active, List<Integer> finished, Map<Integer,List<Integer>> done, Boolean outing) {
        boolean valid() {
            int[] counts = {7, 8, 6, 5, 5, 4, 5, 5};
            return (active == null || active >= -1 && active < counts.length)
                && (finished == null || World.validIds(finished, counts.length))
                && (done == null || done.entrySet().stream().allMatch(e ->
                    e.getKey() >= 0 && e.getKey() < counts.length
                    && World.validIds(e.getValue(), counts[e.getKey()])
                    && e.getValue().size() < counts[e.getKey()]));
        }
    }
    public record World(int coins, List<Integer> found, List<Integer> lost, List<Integer> loot,
                        List<Integer> seen, int floor, int boots, int ward, int tent, double x, double y,
                        Integer form, Map<Integer,Integer> endings, Map<String,String> memories, int care, City city) {
        private static boolean validIds(List<Integer> ids, int size) {
            return ids != null && ids.size() <= size && new HashSet<>(ids).size() == ids.size()
                && ids.stream().allMatch(i -> i != null && i >= 0 && i < size);
        }
        boolean valid(int stage) {
            return validIds(found, 6) && found.size() == Math.min(stage, 6)
                && validIds(lost, 27) && validIds(loot, 108) && validIds(seen, 9)
                && (form == null || form == -1 || (form < 6 ? found.contains(form) : lost.contains(form - 6)))
                && (city == null || city.valid()) && care >= 0 && (endings == null || endings.entrySet().stream().allMatch(e ->
                    e.getKey() >= 0 && e.getKey() < 8 && e.getValue()!=null && (e.getValue()==1 || e.getValue()==2)))
                && (memories == null || memories.size() <= 11 && memories.entrySet().stream().allMatch(e ->
                    e.getKey().matches("job[0-5]|pet[0-4]") && e.getValue()!=null && e.getValue().length()<300))
                && coins >= 0 && floor >= 0 && boots >= 0 && boots <= 3 && ward >= 0 && ward <= 3
                && tent >= 0 && tent <= 3 && x >= 0 && x < 2520 && y >= 0 && y < 2520;
        }
    }
    public record Progress(int hero, int stage, int buddy, boolean cozy, Map<Integer, Room> rooms, World world) {
        boolean rescued(int id) {
            if (world == null) return id >= 0 && id < Math.min(stage, 6);
            return id < 6 ? world.found().contains(id) : world.lost().contains(id - 6);
        }
    }
    private final ObjectMapper mapper;
    private final Path dir = Path.of("saves");
    public Game(ObjectMapper mapper) { this.mapper = mapper; }

    @PostMapping
    public Map<String,UUID> save(@RequestBody Progress p) throws IOException {
        if(p.hero()<0 || p.hero()>3 || p.stage()<0 || p.stage()>7 ||
           (p.world()!=null && !p.world().valid(p.stage())) || (p.buddy()!=-1 && !p.rescued(p.buddy())))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        if (p.rooms() != null) {
            for (var entry : p.rooms().entrySet()) {
                if (!p.rescued(entry.getKey())
                        || entry.getValue() == null || !entry.getValue().valid())
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
            }
        }
        Files.createDirectories(dir);
        UUID id=UUID.randomUUID();
        Files.write(dir.resolve(id+".json"),mapper.writeValueAsBytes(p),StandardOpenOption.CREATE_NEW);
        return Map.of("code",id);
    }
    @GetMapping("/{code}")
    public Progress load(@PathVariable("code") UUID code) throws IOException {
        Path path=dir.resolve(code+".json");
        if(!Files.isRegularFile(path)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return mapper.readValue(path.toFile(),Progress.class);
    }
}
